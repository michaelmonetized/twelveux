import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises"
import { resolve } from "node:path"

const REGISTRY_ITEM_SCHEMA = "https://ui.shadcn.com/schema/registry-item.json"

function parseArgs(argv) {
  let registryFile = "./registry.json"
  let outputDir = "./public/r"
  let cwd = process.cwd()

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if ((arg === "-o" || arg === "--output") && argv[i + 1]) {
      outputDir = argv[++i]
    } else if ((arg === "-c" || arg === "--cwd") && argv[i + 1]) {
      cwd = argv[++i]
    } else if (!arg.startsWith("-")) {
      registryFile = arg
    }
  }

  return {
    cwd: resolve(cwd),
    registryFile: resolve(cwd, registryFile),
    outputDir: resolve(cwd, outputDir),
  }
}

async function main() {
  const { cwd, registryFile, outputDir } = parseArgs(process.argv.slice(2))
  const rawRegistry = await readFile(registryFile, "utf8")
  const registry = JSON.parse(rawRegistry)

  if (!registry || typeof registry !== "object" || !Array.isArray(registry.items)) {
    throw new Error(`Invalid registry file found at ${registryFile}.`)
  }

  await mkdir(outputDir, { recursive: true })

  await Promise.all([
    copyFile(registryFile, resolve(outputDir, "registry.json")),
    ...registry.items.map(async (item) => {
      if (!item || typeof item !== "object" || !Array.isArray(item.files)) {
        return
      }
      if (typeof item.name !== "string" || typeof item.type !== "string") {
        throw new Error(`Invalid registry item found: missing name or type.`)
      }

      const files = await Promise.all(
        item.files.map(async (file) => {
          const content = await readFile(resolve(cwd, file.path), "utf8")
          // Preserve exact shadcn build key order: path, content, type, target, ...
          const { path, type, target, ...rest } = file
          return {
            path,
            content,
            type,
            ...(target !== undefined ? { target } : {}),
            ...rest,
          }
        })
      )

      // Preserve exact shadcn registryItemSchema key order for byte-for-byte parity
      const canonicalOrder = [
        "name",
        "type",
        "title",
        "author",
        "description",
        "dependencies",
        "devDependencies",
        "registryDependencies",
        "files",
        "tailwind",
        "cssVars",
        "css",
        "envVars",
        "meta",
        "docs",
        "categories",
        "extends",
      ]

      const builtItem = { $schema: REGISTRY_ITEM_SCHEMA }
      const itemWithFiles = { ...item, files }
      for (const key of canonicalOrder) {
        if (itemWithFiles[key] !== undefined) {
          builtItem[key] = itemWithFiles[key]
        }
      }
      for (const key of Object.keys(itemWithFiles)) {
        if (!(key in builtItem) && itemWithFiles[key] !== undefined) {
          builtItem[key] = itemWithFiles[key]
        }
      }

      await writeFile(
        resolve(outputDir, `${item.name}.json`),
        JSON.stringify(builtItem, null, 2)
      )
    }),
  ])
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
