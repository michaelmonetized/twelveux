import type { GlassSettings } from "@/registry/twelveux/glass/defaults"

export const SITE_URL = "https://twelveux.vercel.app"
export const REPO_URL = "https://github.com/michaelmonetized/twelveux"
export const RELEASES_URL = `${REPO_URL}/releases`
export const RELEASES_ATOM_URL = `${REPO_URL}/releases.atom`
export const REGISTRY_INDEX_URL = `${SITE_URL}/r/registry.json`

export type RegistryItemName =
  | "glass"
  | "glass-card"
  | "glass-nav"
  | "glass-button"
  | "theme"
  | "max"
  | "og"

export type RegistryItemMeta = {
  name: RegistryItemName
  title: string
  category: "primitive" | "core" | "theme" | "showcase"
  type: "registry:ui" | "registry:theme" | "registry:style" | "registry:block"
  summary: string
  registryUrl: string
  installCommand: string
  namespaceCommand: string
  installedTargets: string[]
  autoInstalls?: RegistryItemName[]
  requiresCssImport?: string
  usageSnippet: string
}

export const ALL_PRIMITIVES_INSTALL_CMD = `npx shadcn@latest add ${SITE_URL}/r/glass-card.json ${SITE_URL}/r/glass-nav.json ${SITE_URL}/r/glass-button.json`

export const GLASS_PRIMITIVE_PRESETS: Record<
  "glass-card" | "glass-nav" | "glass-button",
  GlassSettings
> = {
  "glass-card": {
    ior: 1.85,
    chromatic: 0.1,
    edgeWidth: 64,
    specPower: 48,
    specIntensity: 0.85,
    fresnelIntensity: 1.1,
    blur: 2.2,
    split: 0.08,
    splitAngle: 130,
    falloff: 120,
  },
  "glass-nav": {
    ior: 1.55,
    chromatic: 0.06,
    edgeWidth: 22,
    specPower: 52,
    specIntensity: 0.85,
    fresnelIntensity: 1.0,
    blur: 1.6,
    split: 0.1,
    splitAngle: 130,
    falloff: 48,
  },
  "glass-button": {
    ior: 1.8,
    chromatic: 0.08,
    edgeWidth: 12,
    specPower: 48,
    specIntensity: 0.9,
    fresnelIntensity: 1.0,
    blur: 0.8,
    split: 0.12,
    splitAngle: 130,
    falloff: 28,
  },
}

export const REGISTRY_ITEMS: RegistryItemMeta[] = [
  {
    name: "glass-card",
    title: "Glass Card",
    category: "primitive",
    type: "registry:ui",
    summary:
      "Composable liquid glass card surface with dark, light, theme-aware surface, and clear tones plus header, title, description, action, content, and footer slots.",
    registryUrl: `${SITE_URL}/r/glass-card.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-card.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-card",
    installedTargets: ["components/ui/glass-card.tsx"],
    autoInstalls: ["glass"],
    usageSnippet: `import {
  GlassCard,
  GlassCardHeader,
  GlassCardTitle,
  GlassCardDescription,
  GlassCardFooter,
} from "@/components/ui/glass-card"

export function FeatureCard() {
  return (
    <section data-glass-over-scene className="relative p-8">
      <img data-glass-scene src="/hero.jpg" alt="" className="absolute inset-0 size-full object-cover" />
      <GlassCard tone="dark" interactive className="relative max-w-md">
        <GlassCardHeader>
          <GlassCardTitle as="h2">Liquid Glass Card</GlassCardTitle>
          <GlassCardDescription>
            Tuned refraction & contrast-safe scrims out of the box.
          </GlassCardDescription>
        </GlassCardHeader>
        <GlassCardFooter>
          <a href="/docs" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900">
            Get started
          </a>
        </GlassCardFooter>
      </GlassCard>
    </section>
  )
}`,
  },
  {
    name: "glass-nav",
    title: "Glass Nav",
    category: "primitive",
    type: "registry:ui",
    summary:
      "Floating or sticky pill navigation bar with tuned edge optics, semantic nav landmark, active aria-current links, asChild support, and mobile-safe scroll.",
    registryUrl: `${SITE_URL}/r/glass-nav.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-nav.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-nav",
    installedTargets: ["components/ui/glass-nav.tsx"],
    autoInstalls: ["glass"],
    usageSnippet: `import Link from "next/link"
import {
  GlassNav,
  GlassNavBrand,
  GlassNavLinks,
  GlassNavLink,
  GlassNavActions,
} from "@/components/ui/glass-nav"

export function HeaderBar() {
  return (
    <div data-glass-over-scene className="relative p-6">
      <img data-glass-scene src="/hero.jpg" alt="" className="absolute inset-0 size-full object-cover" />
      <GlassNav sticky aria-label="Site navigation">
        <GlassNavBrand>twelveux</GlassNavBrand>
        <GlassNavLinks>
          <GlassNavLink href="/" active>Home</GlassNavLink>
          <GlassNavLink asChild>
            <Link href="/docs">Docs</Link>
          </GlassNavLink>
        </GlassNavLinks>
        <GlassNavActions>
          <Link href="/docs" className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white">
            Start
          </Link>
        </GlassNavActions>
      </GlassNav>
    </div>
  )
}`,
  },
  {
    name: "glass-button",
    title: "Glass Button",
    category: "primitive",
    type: "registry:ui",
    summary:
      "Refractive liquid glass button with 4 variants, 4 sizes, matching SDF corner radii, unclipped focus rings, disabled handling, and Radix Slot asChild.",
    registryUrl: `${SITE_URL}/r/glass-button.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-button.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-button",
    installedTargets: ["components/ui/glass-button.tsx"],
    autoInstalls: ["glass"],
    usageSnippet: `import Link from "next/link"
import { GlassButton } from "@/components/ui/glass-button"

export function HeroActions() {
  return (
    <div data-glass-over-scene className="relative flex gap-3 p-8">
      <img data-glass-scene src="/hero.jpg" alt="" className="absolute inset-0 size-full object-cover" />
      <GlassButton variant="primary" size="lg" radius="full" asChild>
        <Link href="/docs">Get started</Link>
      </GlassButton>
      <GlassButton variant="default" size="lg">
        Explore primitives
      </GlassButton>
    </div>
  )
}`,
  },
  {
    name: "glass",
    title: "Glass",
    category: "core",
    type: "registry:ui",
    summary:
      "pen.dev liquid glass WebGL shader (exact glass.glsl) with Glass, GlassText, and shared GlassStage components.",
    registryUrl: `${SITE_URL}/r/glass.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass",
    installedTargets: [
      "components/ui/glass/glass.tsx",
      "components/ui/glass/glass-stage.tsx",
      "components/ui/glass/defaults.ts",
      "components/ui/glass/sdf.ts",
      "components/ui/glass/shader.ts",
      "components/ui/glass/webgl.ts",
      "components/ui/glass/capture.ts",
      "components/ui/glass/radii.ts",
      "components/ui/glass/use-glass.ts",
      "components/ui/glass/text-sdf.ts",
      "components/ui/glass/glass-text.tsx",
      "components/ui/glass/glass.glsl",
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
    category: "theme",
    type: "registry:theme",
    summary:
      "Phi type & spacing scale, Catppuccin Latte (light) & Mocha (dark) semantic tokens, and Max sans-serif (auto-installs max).",
    registryUrl: `${SITE_URL}/r/theme.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/theme.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/theme",
    installedTargets: ["styles/twelveux-theme.css"],
    autoInstalls: ["max"],
    requiresCssImport: '@import "../styles/twelveux-theme.css";',
    usageSnippet: `/* Place at the top of app/globals.css right after @import "tailwindcss"; */
@import "tailwindcss";
@import "../styles/twelveux-theme.css";`,
  },
  {
    name: "max",
    title: "Max",
    category: "theme",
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
    category: "showcase",
    type: "registry:block",
    summary:
      "Interactive 2009–2012 twelve.ux UI control kit with toggleable classic chrome and live GlassStage lens skin (auto-installs glass).",
    registryUrl: `${SITE_URL}/r/og.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/og.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/og",
    installedTargets: [
      "components/ui/og/og.css",
      "components/ui/og/mock.tsx",
    ],
    autoInstalls: ["glass"],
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
