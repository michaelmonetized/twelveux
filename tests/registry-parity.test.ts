import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { dirname, join, posix, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"

import * as docsOgRoute from "@/app/docs/opengraph-image"
import * as docsTwitterRoute from "@/app/docs/twitter-image"
import * as kitOgRoute from "@/app/kit/opengraph-image"
import * as kitTwitterRoute from "@/app/kit/twitter-image"
import * as ogOgRoute from "@/app/og/opengraph-image"
import * as ogTwitterRoute from "@/app/og/twitter-image"
import * as rootOgRoute from "@/app/opengraph-image"
import * as rootTwitterRoute from "@/app/twitter-image"
import { buildDocsJsonLd, buildHomeJsonLd, serializeJsonLd } from "@/lib/json-ld"
import {
  ALL_PRIMITIVES_INSTALL_CMD,
  GLASS_PRIMITIVE_ITEMS,
  GLASS_PRIMITIVE_PRESETS,
  REGISTRY_INDEX_URL,
  REGISTRY_ITEMS,
  REPO_URL,
  SITE_URL,
} from "@/lib/registry-meta"
import nextConfig from "@/next.config"
import { GLASS_BADGE_DEFAULTS } from "@/registry/twelveux/glass-badge"
import { GLASS_BUTTON_DEFAULTS } from "@/registry/twelveux/glass-button"
import { GLASS_CARD_DEFAULTS } from "@/registry/twelveux/glass-card"
import { GLASS_DIALOG_DEFAULTS } from "@/registry/twelveux/glass-dialog"
import { GLASS_INPUT_DEFAULTS } from "@/registry/twelveux/glass-input"
import { GLASS_NAV_DEFAULTS } from "@/registry/twelveux/glass-nav"
import { GLASS_POPOVER_DEFAULTS } from "@/registry/twelveux/glass-popover"
import { GLASS_SELECT_DEFAULTS } from "@/registry/twelveux/glass-select"
import { GLASS_SHEET_DEFAULTS } from "@/registry/twelveux/glass-sheet"
import { GLASS_SWITCH_DEFAULTS } from "@/registry/twelveux/glass-switch"
import { GLASS_TABS_DEFAULTS } from "@/registry/twelveux/glass-tabs"
import { GLASS_TOOLTIP_DEFAULTS } from "@/registry/twelveux/glass-tooltip"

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

  it("uses canonical live site URL, has 19 items, and matches public/r/registry.json", () => {
    expect(rootRegistry.homepage).toBe(SITE_URL)
    expect(rootRegistry.items).toHaveLength(19)
    expect(REGISTRY_ITEMS).toHaveLength(19)
    expect(GLASS_PRIMITIVE_ITEMS).toHaveLength(12)
    expect(publicRegistry).toEqual(rootRegistry)
    expect(rootRegistry.items.map((item) => item.name).sort()).toEqual(
      REGISTRY_ITEMS.map((item) => item.name).sort()
    )

    // Verify exact public/r/*.json filename set parity (catches stale/orphan outputs)
    const publicRFiles = readdirSync(join(ROOT, "public/r"))
      .filter((entry) => entry.endsWith(".json"))
      .sort()
    const expectedRFiles = [
      "registry.json",
      ...rootRegistry.items.map((item) => `${item.name}.json`),
    ].sort()
    expect(publicRFiles).toEqual(expectedRFiles)

    const formDrawer = rootRegistry.items.find((item) => item.name === "glass-form-drawer")
    expect(formDrawer?.type).toBe("registry:block")
    expect(formDrawer?.registryDependencies?.slice().sort()).toEqual([
      `${SITE_URL}/r/glass-badge.json`,
      `${SITE_URL}/r/glass-button.json`,
      `${SITE_URL}/r/glass-input.json`,
      `${SITE_URL}/r/glass-select.json`,
      `${SITE_URL}/r/glass-sheet.json`,
      `${SITE_URL}/r/glass-switch.json`,
    ])

    const commandPalette = rootRegistry.items.find(
      (item) => item.name === "glass-command-palette"
    )
    expect(commandPalette?.type).toBe("registry:block")
    expect(commandPalette?.dependencies).toEqual(["lucide-react"])
    expect(commandPalette?.registryDependencies?.slice().sort()).toEqual([
      `${SITE_URL}/r/glass-badge.json`,
      `${SITE_URL}/r/glass-button.json`,
      `${SITE_URL}/r/glass-dialog.json`,
      `${SITE_URL}/r/glass-input.json`,
    ])

    const settingsShell = rootRegistry.items.find(
      (item) => item.name === "glass-settings-shell"
    )
    expect(settingsShell?.type).toBe("registry:block")
    expect(settingsShell?.dependencies).toEqual(["lucide-react"])
    expect(settingsShell?.registryDependencies?.slice().sort()).toEqual([
      `${SITE_URL}/r/glass-badge.json`,
      `${SITE_URL}/r/glass-button.json`,
      `${SITE_URL}/r/glass-card.json`,
      `${SITE_URL}/r/glass-input.json`,
      `${SITE_URL}/r/glass-select.json`,
      `${SITE_URL}/r/glass-switch.json`,
      `${SITE_URL}/r/glass-tabs.json`,
    ])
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
    expect(GLASS_PRIMITIVE_PRESETS["glass-input"]).toEqual(GLASS_INPUT_DEFAULTS)
    expect(GLASS_PRIMITIVE_PRESETS["glass-switch"]).toEqual(GLASS_SWITCH_DEFAULTS)
    expect(GLASS_PRIMITIVE_PRESETS["glass-sheet"]).toEqual(GLASS_SHEET_DEFAULTS)
    expect(GLASS_PRIMITIVE_PRESETS["glass-popover"]).toEqual(GLASS_POPOVER_DEFAULTS)
    expect(GLASS_PRIMITIVE_PRESETS["glass-select"]).toEqual(GLASS_SELECT_DEFAULTS)
    expect(GLASS_PRIMITIVE_PRESETS["glass-tooltip"]).toEqual(GLASS_TOOLTIP_DEFAULTS)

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

  it("configures CORS, CORP, /llms.txt, and non-immutable OG/Twitter headers in next.config.ts", async () => {
    expect(typeof nextConfig.headers).toBe("function")
    const rules = await nextConfig.headers!()
    const bySource = new Map(rules.map((r) => [r.source, r.headers]))

    for (const source of [
      "/r/:path*",
      "/max/:path*",
      "/og/:path+.:ext(jpg|jpeg|png|webp|svg|gif|avif)",
    ]) {
      const headers = bySource.get(source)
      expect(headers, `Missing header rule for ${source}`).toBeDefined()
      const headerMap = new Map(headers!.map((h) => [h.key.toLowerCase(), h.value]))
      expect(headerMap.get("access-control-allow-origin")).toBe("*")
      expect(headerMap.get("cross-origin-resource-policy")).toBe("cross-origin")
    }

    // Must not match /og HTML page with immutable wildcard rule
    expect(bySource.has("/og/:path*")).toBe(false)

    const baseHeaders = bySource.get("/:path*")
    expect(baseHeaders).toBeDefined()
    const baseMap = new Map(baseHeaders!.map((h) => [h.key.toLowerCase(), h.value]))
    expect(baseMap.get("x-content-type-options")).toBe("nosniff")

    const llmsHeaders = bySource.get("/llms.txt")
    expect(llmsHeaders).toBeDefined()
    const llmsMap = new Map(llmsHeaders!.map((h) => [h.key.toLowerCase(), h.value]))
    expect(llmsMap.get("content-type")).toBe("text/plain; charset=utf-8")
    expect(llmsMap.get("x-content-type-options")).toBe("nosniff")
    expect(llmsMap.get("access-control-allow-origin")).toBe("*")
    expect(llmsMap.get("cross-origin-resource-policy")).toBe("cross-origin")
    expect(llmsMap.get("cache-control")).toMatch(/max-age=\d+/)
    expect(llmsMap.get("cache-control")).not.toMatch(/immutable/i)

    for (const socialRoute of [
      "/opengraph-image",
      "/twitter-image",
      "/docs/opengraph-image",
      "/docs/twitter-image",
      "/kit/opengraph-image",
      "/kit/twitter-image",
      "/og/opengraph-image",
      "/og/twitter-image",
    ]) {
      const socialHeaders = bySource.get(socialRoute)
      expect(socialHeaders, `Missing header rule for ${socialRoute}`).toBeDefined()
      const socialMap = new Map(socialHeaders!.map((h) => [h.key.toLowerCase(), h.value]))
      expect(socialMap.get("x-content-type-options")).toBe("nosniff")
      expect(socialMap.get("cache-control")).toMatch(/max-age=\d+/)
      expect(socialMap.get("cache-control")).not.toMatch(/immutable/i)
    }
  })
})

describe("llms.txt parity, JSON-LD XSS safety, and static OG/Twitter PNG routes", () => {
  it("keeps public/llms.txt in parity with all 19 registry items and core routes", () => {
    const llmsPath = join(ROOT, "public/llms.txt")
    expect(existsSync(llmsPath)).toBe(true)
    const content = readFileSync(llmsPath, "utf8")

    expect(content).toContain("# twelveux")
    expect(content).toContain("## Registry Items (19 Free Items)")
    expect(content).toContain(SITE_URL)
    expect(content).toContain(`${SITE_URL}/docs`)
    expect(content).toContain(`${SITE_URL}/kit`)
    expect(content).toContain(`${SITE_URL}/og`)
    expect(content).toContain(REGISTRY_INDEX_URL)
    expect(content).toContain(REPO_URL)
    expect(content).toContain("@twelveux")
    expect(rootOgRoute.alt).toContain("19")
    expect(rootTwitterRoute.alt).toContain("19")
    expect(docsOgRoute.alt).toContain("19")
    expect(docsTwitterRoute.alt).toContain("19")
    expect(JSON.stringify(buildDocsJsonLd())).toContain("19 free")

    for (const item of REGISTRY_ITEMS) {
      expect(content, `public/llms.txt missing item name ${item.name}`).toContain(item.name)
      expect(content, `public/llms.txt missing direct install cmd for ${item.name}`).toContain(
        item.installCommand
      )
      expect(content, `public/llms.txt missing namespace cmd for ${item.name}`).toContain(
        item.namespaceCommand
      )
    }
  })

  it("escapes XSS breakouts in serializeJsonLd while preserving JSON.parse round-trip fidelity", () => {
    const payload = {
      "@context": "https://schema.org",
      name: "twelveux </script><script>alert(1)</script><!-- --> & \u2028\u2029",
    }
    const serialized = serializeJsonLd(payload)
    expect(serialized).not.toContain("<")
    expect(serialized).not.toContain(">")
    expect(serialized).not.toContain("&")
    expect(serialized).not.toContain("\u2028")
    expect(serialized).not.toContain("\u2029")
    expect(serialized).toContain("\\u003c")
    expect(serialized).toContain("\\u003e")
    expect(serialized).toContain("\\u0026")
    expect(serialized).toContain("\\u2028")
    expect(serialized).toContain("\\u2029")
    expect(JSON.parse(serialized)).toEqual(payload)

    const homeJson = serializeJsonLd(buildHomeJsonLd())
    const docsJson = serializeJsonLd(buildDocsJsonLd())
    expect(JSON.parse(homeJson)).toEqual(buildHomeJsonLd())
    expect(JSON.parse(docsJson)).toEqual(buildDocsJsonLd())
    expect(homeJson).toContain("WebApplication")
    expect(homeJson).toContain("SoftwareSourceCode")
    expect(homeJson).not.toContain('"offers"')
    expect(docsJson).toContain("BreadcrumbList")
    expect(docsJson).toContain("SoftwareSourceCode")
  })

  it(
    "renders valid 1200x630 force-static PNGs with bounded non-immutable headers for all OG/Twitter routes",
    async () => {
      const routes = [
        { label: "root-og", mod: rootOgRoute },
        { label: "root-twitter", mod: rootTwitterRoute },
        { label: "docs-og", mod: docsOgRoute },
        { label: "docs-twitter", mod: docsTwitterRoute },
        { label: "kit-og", mod: kitOgRoute },
        { label: "kit-twitter", mod: kitTwitterRoute },
        { label: "og-og", mod: ogOgRoute },
        { label: "og-twitter", mod: ogTwitterRoute },
      ] as const

      const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
      const renderedRoutes = await Promise.all(
        routes.map(async ({ label, mod }) => {
          expect(mod.dynamic, `${label} must export dynamic="force-static"`).toBe("force-static")
          expect(mod.size, `${label} size must be 1200x630`).toEqual({ width: 1200, height: 630 })
          expect(mod.contentType, `${label} contentType must be image/png`).toBe("image/png")
          expect(typeof mod.alt).toBe("string")
          expect(mod.alt.length).toBeGreaterThan(5)

          const response = mod.default()
          expect(response.status, `${label} response status`).toBe(200)
          expect(response.headers.get("content-type")).toBe("image/png")
          expect(response.headers.get("x-content-type-options")).toBe("nosniff")
          const cacheControl = response.headers.get("cache-control") ?? ""
          expect(cacheControl, `${label} cache-control`).toMatch(/max-age=\d+/)
          expect(cacheControl, `${label} must not be immutable`).not.toMatch(/immutable/i)

          const bytes = Buffer.from(await response.arrayBuffer())
          expect(bytes.byteLength, `${label} PNG byte length`).toBeGreaterThan(1000)
          for (let i = 0; i < pngSignature.length; i++) {
            expect(bytes[i], `${label} PNG magic byte ${i}`).toBe(pngSignature[i])
          }
          expect(bytes.subarray(12, 16).toString("ascii"), `${label} IHDR chunk`).toBe("IHDR")
          expect(bytes.readUInt32BE(16), `${label} PNG width`).toBe(1200)
          expect(bytes.readUInt32BE(20), `${label} PNG height`).toBe(630)

          return [label, bytes] as const
        })
      )
      const buffersByRoute = new Map<string, Buffer>(renderedRoutes)

      // Distinct pages render distinct OG images
      expect(buffersByRoute.get("root-og")!.equals(buffersByRoute.get("docs-og")!)).toBe(false)
      expect(buffersByRoute.get("root-og")!.equals(buffersByRoute.get("kit-og")!)).toBe(false)
      expect(buffersByRoute.get("docs-og")!.equals(buffersByRoute.get("kit-og")!)).toBe(false)
      expect(buffersByRoute.get("kit-og")!.equals(buffersByRoute.get("og-og")!)).toBe(false)
    },
    15_000
  )
})

describe("public pricing, excluded client-name, and PII guards", () => {
  it("contains zero live prices, excluded client names, or PII across public files, registry, llms.txt, and docs", () => {
    const textExtensions = /\.(ts|tsx|js|mjs|css|json|md|glsl|txt|xml|html|svg)$/
    const filesToScan = [
      "README.md",
      "registry.json",
      "next.config.ts",
      "components.json",
      ...walkFiles("app"),
      ...walkFiles("components"),
      ...walkFiles("lib"),
      ...walkFiles("registry/twelveux"),
      ...walkFiles("public"),
      ...walkFiles("drafts"),
    ].filter(
      (rel) =>
        textExtensions.test(rel) &&
        !rel.endsWith(".test.ts") &&
        !rel.endsWith(".test.tsx")
    )

    expect(filesToScan).toContain("public/llms.txt")

    const forbiddenPriceRegex =
      /\$\d+|€\d+|£\d+|\/(?:mo|month|yr|year)\b|\b(?:per\s+(?:month|year|seat)|usd|eur|gbp|stripe)\b/i
    const excludedClientsRegex =
      /\b(?:jennings|mack(?:['’]?s)?[\s_-]*shack|king(?:['’]?s)?[\s_-]*roofing|monarch)\b/i
    const piiProtocolRegex = /\b(?:mailto|tel):/i
    const phoneRegex = /(?:\+?1[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]\d{3}[-.\s]\d{4}\b/
    const ssnRegex = /\b\d{3}-\d{2}-\d{4}\b/
    const emailRegex = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi

    for (const rel of filesToScan) {
      const content = readFileSync(join(ROOT, rel), "utf8")
      expect(
        forbiddenPriceRegex.test(content),
        `Found forbidden price/currency string in ${rel}`
      ).toBe(false)
      expect(
        excludedClientsRegex.test(content),
        `Found excluded client name in ${rel}`
      ).toBe(false)
      expect(
        piiProtocolRegex.test(content),
        `Found mailto:/tel: link in ${rel}`
      ).toBe(false)
      expect(
        phoneRegex.test(content),
        `Found phone-number pattern in ${rel}`
      ).toBe(false)
      expect(
        ssnRegex.test(content),
        `Found SSN pattern in ${rel}`
      ).toBe(false)

      const emails = content.match(emailRegex) ?? []
      const unexpectedEmails = emails.filter(
        (email) => !(rel === "components/waitlist-section.tsx" && email === "you@domain.com")
      )
      expect(
        unexpectedEmails,
        `Found unexpected email address(es) in ${rel}: ${unexpectedEmails.join(", ")}`
      ).toEqual([])
    }

    expect(existsSync(join(ROOT, "public/og/mock-full.jpg"))).toBe(false)
  })
})
