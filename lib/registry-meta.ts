import type { GlassSettings } from "@/registry/twelveux/glass/defaults"

export const SITE_URL = "https://twelveux.vercel.app"
export const REPO_URL = "https://github.com/michaelmonetized/twelveux"
export const RELEASES_URL = `${REPO_URL}/releases`
export const RELEASES_ATOM_URL = `${REPO_URL}/releases.atom`
export const REGISTRY_INDEX_URL = `${SITE_URL}/r/registry.json`

export type GlassPrimitiveName =
  | "glass-card"
  | "glass-nav"
  | "glass-button"
  | "glass-dialog"
  | "glass-tabs"
  | "glass-badge"
  | "glass-input"
  | "glass-switch"
  | "glass-sheet"
  | "glass-popover"
  | "glass-select"
  | "glass-tooltip"

export type StarterBlockName =
  | "glass-form-drawer"
  | "glass-command-palette"
  | "glass-settings-shell"

export type RegistryItemName =
  | "glass"
  | GlassPrimitiveName
  | StarterBlockName
  | "theme"
  | "max"
  | "og"

export type RegistryItemMeta = {
  name: RegistryItemName
  title: string
  category: "primitive" | "block" | "core" | "theme" | "showcase"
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

export const GLASS_PRIMITIVE_PRESETS: Record<GlassPrimitiveName, GlassSettings> = {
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
  "glass-dialog": {
    ior: 1.85,
    chromatic: 0.09,
    edgeWidth: 56,
    specPower: 52,
    specIntensity: 0.85,
    fresnelIntensity: 1.1,
    blur: 2.6,
    split: 0.08,
    splitAngle: 130,
    falloff: 110,
  },
  "glass-tabs": {
    ior: 1.6,
    chromatic: 0.06,
    edgeWidth: 16,
    specPower: 50,
    specIntensity: 0.85,
    fresnelIntensity: 1.0,
    blur: 1.4,
    split: 0.1,
    splitAngle: 130,
    falloff: 36,
  },
  "glass-badge": {
    ior: 1.75,
    chromatic: 0.06,
    edgeWidth: 8,
    specPower: 46,
    specIntensity: 0.85,
    fresnelIntensity: 0.95,
    blur: 0.6,
    split: 0.1,
    splitAngle: 130,
    falloff: 20,
  },
  "glass-input": {
    ior: 1.55,
    chromatic: 0.05,
    edgeWidth: 14,
    specPower: 52,
    specIntensity: 0.75,
    fresnelIntensity: 0.95,
    blur: 1.2,
    split: 0.08,
    splitAngle: 130,
    falloff: 32,
  },
  "glass-switch": {
    ior: 1.75,
    chromatic: 0.06,
    edgeWidth: 8,
    specPower: 50,
    specIntensity: 0.9,
    fresnelIntensity: 1.0,
    blur: 0.7,
    split: 0.1,
    splitAngle: 130,
    falloff: 20,
  },
  "glass-sheet": {
    ior: 1.85,
    chromatic: 0.08,
    edgeWidth: 48,
    specPower: 52,
    specIntensity: 0.85,
    fresnelIntensity: 1.1,
    blur: 2.6,
    split: 0.08,
    splitAngle: 130,
    falloff: 104,
  },
  "glass-popover": {
    ior: 1.75,
    chromatic: 0.08,
    edgeWidth: 28,
    specPower: 50,
    specIntensity: 0.85,
    fresnelIntensity: 1.05,
    blur: 2.0,
    split: 0.08,
    splitAngle: 130,
    falloff: 72,
  },
  "glass-select": {
    ior: 1.6,
    chromatic: 0.06,
    edgeWidth: 16,
    specPower: 50,
    specIntensity: 0.8,
    fresnelIntensity: 0.95,
    blur: 1.4,
    split: 0.08,
    splitAngle: 130,
    falloff: 36,
  },
  "glass-tooltip": {
    ior: 1.7,
    chromatic: 0.06,
    edgeWidth: 10,
    specPower: 48,
    specIntensity: 0.85,
    fresnelIntensity: 0.95,
    blur: 1.0,
    split: 0.08,
    splitAngle: 130,
    falloff: 24,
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
    name: "glass-dialog",
    title: "Glass Dialog",
    category: "primitive",
    type: "registry:ui",
    summary:
      "Accessible Radix Dialog modal with refractive Glass surface, automatic portal scene/DOM backdrop resolution, 0 WebGL contexts while closed, and pinned close control.",
    registryUrl: `${SITE_URL}/r/glass-dialog.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-dialog.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-dialog",
    installedTargets: ["components/ui/glass-dialog.tsx"],
    autoInstalls: ["glass"],
    usageSnippet: `import { GlassButton } from "@/components/ui/glass-button"
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogHeader,
  GlassDialogTitle,
  GlassDialogTrigger,
} from "@/components/ui/glass-dialog"

export function CommandModal() {
  return (
    <GlassDialog>
      <GlassDialogTrigger asChild>
        <GlassButton variant="primary">Open dialog</GlassButton>
      </GlassDialogTrigger>
      <GlassDialogContent tone="dark" size="default">
        <GlassDialogHeader>
          <GlassDialogTitle>Refractive Dialog</GlassDialogTitle>
          <GlassDialogDescription>
            Mounts one WebGL context only while open, with focus trapping and Escape support.
          </GlassDialogDescription>
        </GlassDialogHeader>
        <GlassDialogFooter>
          <GlassDialogClose asChild>
            <button type="button" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900">
              Done
            </button>
          </GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}`,
  },
  {
    name: "glass-tabs",
    title: "Glass Tabs",
    category: "primitive",
    type: "registry:ui",
    summary:
      "Radix Tabs primitive with a single shared WebGL Glass tab bar, WCAG AA inverted active pills, roving keyboard navigation, vertical mode, and optional refractive panels.",
    registryUrl: `${SITE_URL}/r/glass-tabs.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-tabs.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-tabs",
    installedTargets: ["components/ui/glass-tabs.tsx"],
    autoInstalls: ["glass"],
    usageSnippet: `import {
  GlassTabs,
  GlassTabsContent,
  GlassTabsList,
  GlassTabsTrigger,
} from "@/components/ui/glass-tabs"

export function SettingsTabs() {
  return (
    <GlassTabs defaultValue="optics" tone="dark">
      <GlassTabsList aria-label="Surface settings">
        <GlassTabsTrigger value="optics">Optics</GlassTabsTrigger>
        <GlassTabsTrigger value="tokens">Tokens</GlassTabsTrigger>
        <GlassTabsTrigger value="motion">Motion</GlassTabsTrigger>
      </GlassTabsList>
      <GlassTabsContent value="optics" glass>
        Tune IOR, chromatic split, and specular edge highlights.
      </GlassTabsContent>
      <GlassTabsContent value="tokens" glass>
        Inherits Catppuccin Latte & Mocha or default shadcn tokens.
      </GlassTabsContent>
      <GlassTabsContent value="motion" glass>
        Respects prefers-reduced-motion and forced-colors automatically.
      </GlassTabsContent>
    </GlassTabs>
  )
}`,
  },
  {
    name: "glass-badge",
    title: "Glass Badge",
    category: "primitive",
    type: "registry:ui",
    summary:
      "Refractive status pill and dismissible filter chip with 6 WCAG AA variants, optional pulse dot, Radix Slot asChild, and zero-context staged mode for GlassStage.",
    registryUrl: `${SITE_URL}/r/glass-badge.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-badge.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-badge",
    installedTargets: ["components/ui/glass-badge.tsx"],
    autoInstalls: ["glass"],
    usageSnippet: `import { GlassBadge } from "@/components/ui/glass-badge"

export function StatusPills({ onRemove }: { onRemove?: () => void }) {
  return (
    <div data-glass-over-scene className="relative flex flex-wrap gap-2 p-6">
      <img data-glass-scene src="/hero.jpg" alt="" className="absolute inset-0 size-full object-cover" />
      <GlassBadge variant="success" dot pulse>
        Live WebGL
      </GlassBadge>
      <GlassBadge variant="primary" onDismiss={onRemove} dismissLabel="Remove filter">
        Tailwind v4
      </GlassBadge>
      <GlassBadge variant="outline" staged>
        Shared GlassStage face
      </GlassBadge>
    </div>
  )
}`,
  },
  {
    name: "glass-input",
    title: "Glass Input",
    category: "primitive",
    type: "registry:ui",
    summary:
      "Refractive GlassInput, GlassTextarea, and Radix GlassLabel controls with WCAG AA scrims, unclipped focus rings, aria-invalid & disabled states, ref forwarding, and optional staged mode.",
    registryUrl: `${SITE_URL}/r/glass-input.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-input.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-input",
    installedTargets: ["components/ui/glass-input.tsx"],
    autoInstalls: ["glass"],
    usageSnippet: `import { GlassInput, GlassLabel, GlassTextarea } from "@/components/ui/glass-input"

export function ProfileForm() {
  return (
    <form data-glass-over-scene className="relative grid gap-4 p-6">
      <img data-glass-scene src="/hero.jpg" alt="" className="absolute inset-0 size-full object-cover" />
      <div className="relative grid gap-1.5">
        <GlassLabel htmlFor="project-name">Project name</GlassLabel>
        <GlassInput id="project-name" placeholder="twelveux" />
      </div>
      <div className="relative grid gap-1.5">
        <GlassLabel htmlFor="project-notes">Notes</GlassLabel>
        <GlassTextarea id="project-notes" placeholder="Describe your liquid glass surface..." />
      </div>
    </form>
  )
}`,
  },
  {
    name: "glass-switch",
    title: "Glass Switch",
    category: "primitive",
    type: "registry:ui",
    summary:
      "Accessible liquid glass toggle switch with native role=\"switch\", controlled/uncontrolled state, Space/Enter keyboard support, >=44px touch target wrapper, forced-colors tokens, and reduced-motion fallbacks.",
    registryUrl: `${SITE_URL}/r/glass-switch.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-switch.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-switch",
    installedTargets: ["components/ui/glass-switch.tsx"],
    autoInstalls: ["glass"],
    usageSnippet: `import * as React from "react"
import { GlassSwitch } from "@/components/ui/glass-switch"

export function OpticsToggle() {
  const [enabled, setEnabled] = React.useState(true)

  return (
    <div className="flex items-center gap-3">
      <GlassSwitch
        id="webgl-refraction"
        checked={enabled}
        onCheckedChange={setEnabled}
      />
      <label htmlFor="webgl-refraction" className="text-sm font-medium text-white">
        Live WebGL refraction ({enabled ? "On" : "Off"})
      </label>
    </div>
  )
}`,
  },
  {
    name: "glass-sheet",
    title: "Glass Sheet",
    category: "primitive",
    type: "registry:ui",
    summary:
      "Accessible Radix Dialog slide-over sheet/drawer with right/left/top/bottom sides, 0 WebGL contexts while closed, portal backdrop capture, safe-area insets, and 44px close button.",
    registryUrl: `${SITE_URL}/r/glass-sheet.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-sheet.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-sheet",
    installedTargets: ["components/ui/glass-sheet.tsx"],
    autoInstalls: ["glass"],
    usageSnippet: `import {
  GlassSheet,
  GlassSheetClose,
  GlassSheetContent,
  GlassSheetDescription,
  GlassSheetFooter,
  GlassSheetHeader,
  GlassSheetTitle,
  GlassSheetTrigger,
} from "@/components/ui/glass-sheet"

export function SettingsDrawer() {
  return (
    <GlassSheet>
      <GlassSheetTrigger asChild>
        <button type="button" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900">
          Open sheet
        </button>
      </GlassSheetTrigger>
      <GlassSheetContent side="right" tone="dark">
        <GlassSheetHeader>
          <GlassSheetTitle>Inspector Sheet</GlassSheetTitle>
          <GlassSheetDescription>
            Slide-over refractive drawer with focus trap, Escape close, and safe-area padding.
          </GlassSheetDescription>
        </GlassSheetHeader>
        <GlassSheetFooter>
          <GlassSheetClose asChild>
            <button type="button" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900">
              Done
            </button>
          </GlassSheetClose>
        </GlassSheetFooter>
      </GlassSheetContent>
    </GlassSheet>
  )
}`,
  },
  {
    name: "glass-popover",
    title: "Glass Popover",
    category: "primitive",
    type: "registry:ui",
    summary:
      "Accessible anchored floating liquid glass popover with aria-expanded/aria-controls, viewport flip & clamping, Escape and outside-click dismiss, keyboard focus management, and 0 WebGL contexts while closed.",
    registryUrl: `${SITE_URL}/r/glass-popover.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-popover.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-popover",
    installedTargets: ["components/ui/glass-popover.tsx"],
    autoInstalls: ["glass"],
    usageSnippet: `import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverTrigger,
} from "@/components/ui/glass-popover"

export function QuickSettingsPopover() {
  return (
    <GlassPopover>
      <GlassPopoverTrigger className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
        Surface options
      </GlassPopoverTrigger>
      <GlassPopoverContent tone="dark" side="bottom" align="start">
        <p className="font-semibold">Refractive Popover</p>
        <p className="text-xs opacity-90">
          Press Escape or click outside to dismiss cleanly and restore focus.
        </p>
        <GlassPopoverClose className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold">
          Done
        </GlassPopoverClose>
      </GlassPopoverContent>
    </GlassPopover>
  )
}`,
  },
  {
    name: "glass-select",
    title: "Glass Select",
    category: "primitive",
    type: "registry:ui",
    summary:
      "Accessible liquid glass select combobox and portaled listbox with full ArrowUp/ArrowDown/Home/End/Enter/Space/Escape and typeahead keyboard navigation, htmlFor/id label association, aria-invalid/disabled states, >=44px mobile tap targets, and staged mode.",
    registryUrl: `${SITE_URL}/r/glass-select.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-select.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-select",
    installedTargets: ["components/ui/glass-select.tsx"],
    autoInstalls: ["glass"],
    usageSnippet: `import { GlassLabel } from "@/components/ui/glass-input"
import {
  GlassSelect,
  GlassSelectContent,
  GlassSelectItem,
  GlassSelectTrigger,
  GlassSelectValue,
} from "@/components/ui/glass-select"

export function ChannelSelect() {
  return (
    <div className="grid gap-1.5">
      <GlassLabel htmlFor="release-channel">Release channel</GlassLabel>
      <GlassSelect defaultValue="production" name="channel">
        <GlassSelectTrigger id="release-channel">
          <GlassSelectValue placeholder="Choose channel" />
        </GlassSelectTrigger>
        <GlassSelectContent>
          <GlassSelectItem value="production">Production</GlassSelectItem>
          <GlassSelectItem value="preview">Preview</GlassSelectItem>
          <GlassSelectItem value="canary">Canary</GlassSelectItem>
        </GlassSelectContent>
      </GlassSelect>
    </div>
  )
}`,
  },
  {
    name: "glass-tooltip",
    title: "Glass Tooltip",
    category: "primitive",
    type: "registry:ui",
    summary:
      "Accessible WCAG 1.4.13 liquid glass tooltip with role=\"tooltip\", merged aria-describedby, hover and keyboard focus/blur triggers, hoverable persistence, Escape dismiss, 0 WebGL contexts while closed, and 0.0px CLS.",
    registryUrl: `${SITE_URL}/r/glass-tooltip.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-tooltip.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-tooltip",
    installedTargets: ["components/ui/glass-tooltip.tsx"],
    autoInstalls: ["glass"],
    usageSnippet: `import {
  GlassTooltip,
  GlassTooltipContent,
  GlassTooltipTrigger,
} from "@/components/ui/glass-tooltip"

export function OpticalHint() {
  return (
    <GlassTooltip delayDuration={200}>
      <GlassTooltipTrigger className="inline-flex min-h-11 items-center rounded-full border border-white/25 bg-black/60 px-4 py-2 text-sm font-medium text-white">
        Hover or focus me
      </GlassTooltipTrigger>
      <GlassTooltipContent side="top" tone="dark">
        Zero WebGL contexts while hidden · press Escape to dismiss.
      </GlassTooltipContent>
    </GlassTooltip>
  )
}`,
  },
  {
    name: "glass-form-drawer",
    title: "Glass Form Drawer",
    category: "block",
    type: "registry:block",
    summary:
      "Copy-paste Form+Drawer starter block composing GlassSheet, GlassInput, GlassSelect, GlassSwitch, GlassButton, and GlassBadge with client-side validation, polite live status announcements, and zero nested WebGL contexts.",
    registryUrl: `${SITE_URL}/r/glass-form-drawer.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-form-drawer.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-form-drawer",
    installedTargets: ["components/ui/blocks/glass-form-drawer.tsx"],
    autoInstalls: [
      "glass-sheet",
      "glass-input",
      "glass-select",
      "glass-switch",
      "glass-button",
      "glass-badge",
    ],
    usageSnippet: `import { GlassFormDrawer } from "@/components/ui/blocks/glass-form-drawer"

export function WorkspaceSettingsAction() {
  return (
    <GlassFormDrawer
      side="right"
      tone="dark"
      triggerLabel="Edit workspace"
      onSubmit={(values) => {
        console.log("Saved workspace settings", values)
      }}
    />
  )
}`,
  },
  {
    name: "glass-command-palette",
    title: "Glass Command Palette",
    category: "block",
    type: "registry:block",
    summary:
      "Keyboard-driven liquid glass command palette starter block composing GlassDialog, GlassInput, GlassBadge, and GlassButton with ARIA combobox/listbox navigation, grouped search filtering, optional opt-in Cmd/Ctrl+K hotkey guard, and zero nested WebGL contexts.",
    registryUrl: `${SITE_URL}/r/glass-command-palette.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-command-palette.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-command-palette",
    installedTargets: ["components/ui/blocks/glass-command-palette.tsx"],
    autoInstalls: [
      "glass-dialog",
      "glass-input",
      "glass-badge",
      "glass-button",
    ],
    usageSnippet: `import { GlassCommandPalette } from "@/components/ui/blocks/glass-command-palette"

export function WorkspaceCommandTrigger() {
  return (
    <GlassCommandPalette
      tone="dark"
      enableHotkey
      onSelect={(command) => {
        console.log("Executed command", command.id)
      }}
    />
  )
}`,
  },
  {
    name: "glass-settings-shell",
    title: "Glass Settings Shell",
    category: "block",
    type: "registry:block",
    summary:
      "Multi-section liquid glass application settings starter block composing GlassCard, GlassTabs, GlassInput, GlassSelect, GlassSwitch, GlassButton, and GlassBadge across Profile, Appearance, Notifications, and Security sections with pure client state, >=44px tap targets, and zero nested WebGL contexts.",
    registryUrl: `${SITE_URL}/r/glass-settings-shell.json`,
    installCommand: `npx shadcn@latest add ${SITE_URL}/r/glass-settings-shell.json`,
    namespaceCommand: "npx shadcn@latest add @twelveux/glass-settings-shell",
    installedTargets: ["components/ui/blocks/glass-settings-shell.tsx"],
    autoInstalls: [
      "glass-card",
      "glass-tabs",
      "glass-input",
      "glass-select",
      "glass-switch",
      "glass-button",
      "glass-badge",
    ],
    usageSnippet: `import { GlassSettingsShell } from "@/components/ui/blocks/glass-settings-shell"

export function WorkspaceSettingsView() {
  return (
    <GlassSettingsShell
      tone="surface"
      onSave={(values) => {
        console.log("Saved local preferences", values)
      }}
    />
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

export const GLASS_PRIMITIVE_ITEMS = REGISTRY_ITEMS.filter(
  (item): item is RegistryItemMeta & { name: GlassPrimitiveName } =>
    item.category === "primitive"
)

export const STARTER_BLOCK_ITEMS = REGISTRY_ITEMS.filter(
  (item): item is RegistryItemMeta & { name: StarterBlockName } =>
    item.category === "block"
)

export const ALL_PRIMITIVES_INSTALL_CMD = `npx shadcn@latest add ${GLASS_PRIMITIVE_ITEMS.map((item) => item.registryUrl).join(" ")}`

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
