import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { dirname, join, posix, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"

import nextConfig from "@/next.config"
import {
  ALL_PRIMITIVES_INSTALL_CMD,
  GLASS_PRIMITIVE_ITEMS,
  GLASS_PRIMITIVE_PRESETS,
  REGISTRY_ITEMS,
  SITE_URL,
} from "@/lib/registry-meta"
import { GLASS_BADGE_DEFAULTS } from "@/registry/twelveux/glass-badge"
import { GLASS_BUTTON_DEFAULTS } from "@/registry/twelveux/glass-button"
import { GLASS_CARD_DEFAULTS } from "@/registry/twelveux/glass-card"
import { GLASS_DIALOG_DEFAULTS } from "@/registry/twelveux/glass-dialog"
import { GLASS_NAV_DEFAULTS } from "@/registry/twelveux/glass-nav"
import { GLASS_TABS_DEFAULTS } from "@/registry/twelveux/glass-tabs"

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..")

type RegistryFile = {
  path: string
  type: string
  target?: string
  content?: string
}

type RegistryItem = {
  name: string
  type: string
  title?: string
  description?: string
  dependencies?: string[]
  registryDependencies?: string[]
  files?: RegistryFile[]
  docs?: string
}

type RegistryIndex = {
  name: string
  homepage: string
  items: RegistryItem[]
}

function readJson<T>(relPath: string): T {
  return JSON.parse(readFileSync(join(ROOT, relPath), "utf8")) as T
}

function walkFiles(relDir: string): string[] {
  const dir = join(ROOT, relDir)
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    const rel = join(relDir, entry)
    if (statSync(full).isDirectory()) {
      out.push(...walkFiles(rel))
    } else {
      out.push(rel)
    }
  }
  return out
}

describe("registry build parity and integrity", () => {
  const rootRegistry = readJson<RegistryIndex>("registry.json")
  const publicRegistry = readJson<RegistryIndex>("public/r/registry.json")

  it("uses canonical live site URL and matches public/r/registry.json", () => {
    expect(rootRegistry.homepage).toBe(SITE_URL)
    expect(publicRegistry).toEqual(rootRegistry)
    expect(rootRegistry.items.map((item) => item.name).sort()).toEqual(
      REGISTRY_ITEMS.map((item) => item.name).sort()
    )
  })

  it("configures a valid @twelveux registry namespace in components.json", () => {
    const componentsConfig = readJson<{ registries?: Record<string, string> }>("components.json")
    expect(componentsConfig.registries?.["@twelveux"]).toBe(`${SITE_URL}/r/{name}.json`)
  })

  it("builds every registry item with exact disk source parity and zero UTF-8 corruption", () => {
    for (const item of rootRegistry.items) {
      const builtPath = join(ROOT, "public/r", `${item.name}.json`)
      expect(existsSync(builtPath), `Missing built registry item: ${builtPath}`).toBe(true)

      const built = readJson<RegistryItem>(`public/r/${item.name}.json`)
      expect(built.name).toBe(item.name)
      expect(built.type).toBe(item.type)
      expect(built.files?.length ?? 0).toBeGreaterThan(0)
      expect(built.files?.length).toBe(item.files?.length)

      for (const file of built.files ?? []) {
        const diskPath = join(ROOT, file.path)
        expect(existsSync(diskPath), `Missing source file ${file.path}`).toBe(true)
        expect(file.path).not.toMatch(/\.test\.[tj]sx?$/)
        const diskContent = readFileSync(diskPath, "utf8")
        expect(file.content).toBe(diskContent)
        expect(file.content).not.toContain("\uFFFD")
        expect(
          file.content,
          `Internal @/registry/ alias leaked into ${item.name}:${file.path}`
        ).not.toContain("@/registry/")
      }

      const meta = REGISTRY_ITEMS.find((entry) => entry.name === item.name)
      expect(meta, `Missing REGISTRY_ITEMS metadata for ${item.name}`).toBeDefined()
      const builtTargets = (built.files ?? [])
        .map((f) => f.target)
        .filter((t): t is string => Boolean(t))
        .sort()
      expect([...(meta?.installedTargets ?? [])].sort()).toEqual(builtTargets)

      const builtRegDeps = (built.registryDependencies ?? [])
        .map((url) => url.match(/^https:\/\/twelveux\.vercel\.app\/r\/([a-z0-9-]+)\.json$/)?.[1])
        .filter((dep): dep is string => Boolean(dep))
        .sort()
      expect([...(meta?.autoInstalls ?? [])].sort()).toEqual(builtRegDeps)
    }
  })

  it("keeps docs primitive optical presets and combined install command in exact parity with exported defaults", () => {
    expect(Object.keys(GLASS_PRIMITIVE_PRESETS).sort()).toEqual(
      GLASS_PRIMITIVE_ITEMS.map((item) => item.name).sort()
    )
    expect(GLASS_PRIMITIVE_PRESETS["glass-card"]).toEqual(GLASS_CARD_DEFAULTS)
    expect(GLASS_PRIMITIVE_PRESETS["glass-nav"]).toEqual(GLASS_NAV_DEFAULTS)
    expect(GLASS_PRIMITIVE_PRESETS["glass-button"]).toEqual(GLASS_BUTTON_DEFAULTS)
    expect(GLASS_PRIMITIVE_PRESETS["glass-dialog"]).toEqual(GLASS_DIALOG_DEFAULTS)
    expect(GLASS_PRIMITIVE_PRESETS["glass-tabs"]).toEqual(GLASS_TABS_DEFAULTS)
    expect(GLASS_PRIMITIVE_PRESETS["glass-badge"]).toEqual(GLASS_BADGE_DEFAULTS)

    for (const item of GLASS_PRIMITIVE_ITEMS) {
      expect(ALL_PRIMITIVES_INSTALL_CMD).toContain(item.registryUrl)
    }
  })

  it("declares every external npm import in transitive dependencies", () => {
    const builtItems = new Map<string, RegistryItem>()
    for (const item of rootRegistry.items) {
      builtItems.set(item.name, readJson<RegistryItem>(`public/r/${item.name}.json`))
    }

    const collectDeps = (name: string, seen = new Set<string>()): Set<string> => {
      if (seen.has(name)) return new Set()
      seen.add(name)
      const item = builtItems.get(name)
      const deps = new Set<string>(item?.dependencies ?? [])
      for (const regDep of item?.registryDependencies ?? []) {
        const match = regDep.match(/^https:\/\/twelveux\.vercel\.app\/r\/([a-z0-9-]+)\.json$/)
        if (!match) continue
        for (const d of collectDeps(match[1], seen)) deps.add(d)
      }
      return deps
    }

    const bareImportRegex =
      /(?:import\s+(?:type\s+)?[\s\S]*?\s+from\s+|import\s*\(\s*)["']([^."'][^"']*)["']/g

    for (const [name, item] of builtItems) {
      const declaredDeps = collectDeps(name)
      for (const file of item.files ?? []) {
        if (!file.content || !/\.[tj]sx?$/.test(file.path)) continue
        let match: RegExpExecArray | null
        bareImportRegex.lastIndex = 0
        while ((match = bareImportRegex.exec(file.content)) !== null) {
          const specifier = match[1]
          if (specifier === "react" || specifier === "react-dom" || specifier === "@/lib/utils") {
            continue
          }
          expect(
            specifier.startsWith("@/"),
            `Unexpected internal alias "${specifier}" in ${name}:${file.path}`
          ).toBe(false)
          const pkgName = specifier.startsWith("@")
            ? specifier.split("/").slice(0, 2).join("/")
            : specifier.split("/")[0]
          expect(
            declaredDeps.has(pkgName),
            `Undeclared npm dependency "${pkgName}" imported by ${name}:${file.path}`
          ).toBe(true)
        }
      }
    }
  })

  it("resolves all registryDependencies URLs and target-graph relative imports", () => {
    const builtItems = new Map<string, RegistryItem>()
    for (const item of rootRegistry.items) {
      builtItems.set(item.name, readJson<RegistryItem>(`public/r/${item.name}.json`))
    }

    const collectTargets = (name: string, seen = new Set<string>()): Set<string> => {
      if (seen.has(name)) return new Set()
      seen.add(name)
      const item = builtItems.get(name)
      expect(item, `Unknown dependency item ${name}`).toBeDefined()
      const targets = new Set<string>()
      for (const f of item?.files ?? []) {
        if (f.target) targets.add(f.target)
      }
      for (const dep of item?.registryDependencies ?? []) {
        const match = dep.match(/^https:\/\/twelveux\.vercel\.app\/r\/([a-z0-9-]+)\.json$/)
        expect(match, `registryDependency must be a full live registry URL: ${dep}`).not.toBeNull()
        const depName = match![1]
        for (const t of collectTargets(depName, seen)) {
          targets.add(t)
        }
      }
      return targets
    }

    const importRegex = /(?:from\s+["'](\.[^"']+)["']|import\s+["'](\.[^"']+)["']|@import\s+["'](\.[^"']+)["'])/g

    for (const [name, item] of builtItems) {
      const availableTargets = collectTargets(name)
      for (const file of item.files ?? []) {
        if (!file.target || !file.content) continue
        const baseDir = posix.dirname(file.target)
        let match: RegExpExecArray | null
        importRegex.lastIndex = 0
        while ((match = importRegex.exec(file.content)) !== null) {
          const specifier = match[1] ?? match[2] ?? match[3]
          const resolved = posix.normalize(posix.join(baseDir, specifier))
          const candidates = [
            resolved,
            `${resolved}.ts`,
            `${resolved}.tsx`,
            `${resolved}.css`,
            `${resolved}/index.ts`,
            `${resolved}/index.tsx`,
          ]
          const found = candidates.some((candidate) => availableTargets.has(candidate))
          expect(
            found,
            `Unresolved relative import "${specifier}" in ${item.name}:${file.target} (checked ${candidates.join(", ")})`
          ).toBe(true)
        }
      }
    }
  })

  it("ensures every hosted asset URL referenced in public/r/*.json exists in public/", () => {
    const assetUrlRegex = /https:\/\/twelveux\.vercel\.app\/((?:max|og)\/[a-zA-Z0-9._/-]+)/g
    const referencedAssets = new Set<string>()

    for (const item of rootRegistry.items) {
      const raw = readFileSync(join(ROOT, "public/r", `${item.name}.json`), "utf8")
      let match: RegExpExecArray | null
      assetUrlRegex.lastIndex = 0
      while ((match = assetUrlRegex.exec(raw)) !== null) {
        referencedAssets.add(match[1])
      }
    }

    expect(referencedAssets.size).toBeGreaterThan(0)
    for (const relAsset of referencedAssets) {
      expect(
        existsSync(join(ROOT, "public", relAsset)),
        `Missing public asset for ${SITE_URL}/${relAsset}`
      ).toBe(true)
    }
  })

  it("configures CORS and CORP headers for /r/, /max/, and /og/ in next.config.ts", async () => {
    expect(typeof nextConfig.headers).toBe("function")
    const rules = await nextConfig.headers!()
    const bySource = new Map(rules.map((r) => [r.source, r.headers]))

    for (const source of ["/r/:path*", "/max/:path*", "/og/:path*"]) {
      const headers = bySource.get(source)
      expect(headers, `Missing header rule for ${source}`).toBeDefined()
      const headerMap = new Map(headers!.map((h) => [h.key.toLowerCase(), h.value]))
      expect(headerMap.get("access-control-allow-origin")).toBe("*")
      expect(headerMap.get("cross-origin-resource-policy")).toBe("cross-origin")
    }

    const baseHeaders = bySource.get("/:path*")
    expect(baseHeaders).toBeDefined()
    const baseMap = new Map(baseHeaders!.map((h) => [h.key.toLowerCase(), h.value]))
    expect(baseMap.get("x-content-type-options")).toBe("nosniff")
  })
})

describe("public pricing and dollar-figure guard", () => {
  it("contains zero live prices or dollar figures across public app, registry, built JSONs, and README", () => {
    const textExtensions = /\.(ts|tsx|js|mjs|css|json|md|glsl)$/
    const filesToScan = [
      "README.md",
      "registry.json",
      ...walkFiles("app"),
      ...walkFiles("components"),
      ...walkFiles("lib"),
      ...walkFiles("registry/twelveux"),
      ...walkFiles("public/r"),
      ...walkFiles("drafts"),
    ].filter(
      (rel) =>
        textExtensions.test(rel) &&
        !rel.endsWith(".test.ts") &&
        !rel.endsWith(".test.tsx")
    )

    const forbiddenPriceRegex = /\$\d+|\/mo\b/i

    for (const rel of filesToScan) {
      const content = readFileSync(join(ROOT, rel), "utf8")
      expect(
        forbiddenPriceRegex.test(content),
        `Found forbidden price/dollar string in ${rel}`
      ).toBe(false)
    }

    expect(existsSync(join(ROOT, "public/og/mock-full.jpg"))).toBe(false)
  })
})
