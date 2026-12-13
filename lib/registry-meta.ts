export const SITE_URL = "https://twelveux.vercel.app"
export const REPO_URL = "https://github.com/michaelmonetized/twelveux"
export const RELEASES_URL = `${REPO_URL}/releases`
export const RELEASES_ATOM_URL = `${REPO_URL}/releases.atom`
export const REGISTRY_INDEX_URL = `${SITE_URL}/r/registry.json`

export type RegistryItemMeta = {
  name: "glass" | "theme" | "max" | "og"
  title: string
  type: "registry:ui" | "registry:theme" | "registry:style" | "registry:block"
  summary: string
  registryUrl: string
  installCommand: string
  namespaceCommand: string
  installedTargets: string[]
  requiresCssImport?: string
  usageSnippet: string
}

export const REGISTRY_ITEMS: RegistryItemMeta[] = [
  {
    name: "glass",
    title: "Glass",
    type: "registry:ui",
    summary:
      "pen.dev liquid glass WebGL shader (exact glass.glsl) with Glass, GlassText, and shared GlassStage components.",
    registryUrl: `${SITE_URL}/r/glass.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass",
    installedTargets: [
      "components/ui/glass/glass.tsx",
      "components/ui/glass/glass-text.tsx",
      "components/ui/glass/glass-stage.tsx",
      "components/ui/glass/defaults.ts",
    ],
    usageSnippet: `import { Glass } from "@/components/ui/glass/glass"
import { GlassText } from "@/components/ui/glass/glass-text"

export function Hero() {
  return (
    <section data-glass-capture className="relative p-10">
      <Glass className="size-72 rounded-full" />
      <GlassText className="text-7xl font-black">GLASS</GlassText>
    </section>
  )
}`,
  },
  {
    name: "theme",
    title: "twelveux theme",
    type: "registry:theme",
    summary:
      "Phi type & spacing scale, Catppuccin Latte (light) & Mocha (dark) semantic tokens, and Max sans-serif (auto-installs max).",
    registryUrl: `${SITE_URL}/r/theme.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/theme.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/theme",
    installedTargets: [
      "styles/twelveux-theme.css",
      "styles/max.css",
    ],
    requiresCssImport: '@import "../styles/twelveux-theme.css";',
    usageSnippet: `/* Place at the top of app/globals.css right after @import "tailwindcss"; */
@import "tailwindcss";
@import "../styles/twelveux-theme.css";`,
  },
  {
    name: "max",
    title: "Max",
    type: "registry:style",
    summary:
      "The Max typeface via CORS-enabled hosted WOFF faces across 8 weights (100–700 & 900), roman and italic.",
    registryUrl: `${SITE_URL}/r/max.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/max.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/max",
    installedTargets: ["styles/max.css"],
    requiresCssImport: '@import "../styles/max.css";',
    usageSnippet: `/* Place at the top of app/globals.css right after @import "tailwindcss"; */
@import "tailwindcss";
@import "../styles/max.css";`,
  },
  {
    name: "og",
    title: "OG & Glass Kit",
    type: "registry:block",
    summary:
      "Interactive 2009–2012 twelve.ux UI control kit with toggleable classic chrome and live GlassStage lens skin (auto-installs glass).",
    registryUrl: `${SITE_URL}/r/og.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/og.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/og",
    installedTargets: [
      "components/ui/og/mock.tsx",
      "components/ui/og/og.css",
    ],
    usageSnippet: `import { OgMock, GlassKitMock } from "@/components/ui/og/mock"

export function Showcase() {
  return <OgMock />
}`,
  },
]

export const MAX_WEIGHTS = [
  { weight: 100, label: "Thin" },
  { weight: 200, label: "ExtraLight" },
  { weight: 300, label: "Light" },
  { weight: 400, label: "Regular" },
  { weight: 500, label: "Medium" },
  { weight: 600, label: "SemiBold" },
  { weight: 700, label: "Bold" },
  { weight: 900, label: "Black" },
] as const

export const NAMESPACE_CONFIG_SNIPPET = `{
  "registries": {
    "@twelveux": "${SITE_URL}/r/{name}.json"
  }
}`
