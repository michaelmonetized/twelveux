"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRight, Moon, Sun, X } from "lucide-react"

import { CopyCommand } from "@/components/copy-command"
import {
  ALL_PRIMITIVES_INSTALL_CMD,
  GLASS_PRIMITIVE_ITEMS,
  MAX_WEIGHTS,
  REGISTRY_ITEMS,
} from "@/lib/registry-meta"

const LATTE_TOKENS = [
  { name: "background", hex: "#eff1f5" },
  { name: "card", hex: "#e6e9ef" },
  { name: "primary", hex: "#1e66f5" },
  { name: "accent", hex: "#04a5e5" },
  { name: "destructive", hex: "#d20f39" },
  { name: "foreground", hex: "#4c4f69" },
] as const

const MOCHA_TOKENS = [
  { name: "background", hex: "#1e1e2e" },
  { name: "card", hex: "#181825" },
  { name: "primary", hex: "#89b4fa" },
  { name: "accent", hex: "#94e2d5" },
  { name: "destructive", hex: "#f38ba8" },
  { name: "foreground", hex: "#cdd6f4" },
] as const

export function RegistryShowcase() {
  const [maxWeight, setMaxWeight] = React.useState<number>(600)
  const [maxItalic, setMaxItalic] = React.useState(false)
  const [specimen, setSpecimen] = React.useState("twelveux renders clean glass & type")
  const [themeMode, setThemeMode] = React.useState<"light" | "dark">("light")
  const [ogTab, setOgTab] = React.useState<"Tab 01" | "Tab 02" | "Tab 03">("Tab 01")
  const [ogSlider, setOgSlider] = React.useState(64)
  const [ogOn, setOgOn] = React.useState(true)

  const glassCardItem = REGISTRY_ITEMS.find((item) => item.name === "glass-card")!
  const glassNavItem = REGISTRY_ITEMS.find((item) => item.name === "glass-nav")!
  const glassButtonItem = REGISTRY_ITEMS.find((item) => item.name === "glass-button")!
  const glassDialogItem = REGISTRY_ITEMS.find((item) => item.name === "glass-dialog")!
  const glassTabsItem = REGISTRY_ITEMS.find((item) => item.name === "glass-tabs")!
  const glassBadgeItem = REGISTRY_ITEMS.find((item) => item.name === "glass-badge")!
  const glassInputItem = REGISTRY_ITEMS.find((item) => item.name === "glass-input")!
  const glassSwitchItem = REGISTRY_ITEMS.find((item) => item.name === "glass-switch")!
  const glassSheetItem = REGISTRY_ITEMS.find((item) => item.name === "glass-sheet")!
  const glassPopoverItem = REGISTRY_ITEMS.find((item) => item.name === "glass-popover")!
  const glassSelectItem = REGISTRY_ITEMS.find((item) => item.name === "glass-select")!
  const glassTooltipItem = REGISTRY_ITEMS.find((item) => item.name === "glass-tooltip")!
  const glassFormDrawerItem = REGISTRY_ITEMS.find((item) => item.name === "glass-form-drawer")!
  const glassCommandPaletteItem = REGISTRY_ITEMS.find((item) => item.name === "glass-command-palette")!
  const glassSettingsShellItem = REGISTRY_ITEMS.find((item) => item.name === "glass-settings-shell")!
  const glassItem = REGISTRY_ITEMS.find((item) => item.name === "glass")!
  const maxItem = REGISTRY_ITEMS.find((item) => item.name === "max")!
  const themeItem = REGISTRY_ITEMS.find((item) => item.name === "theme")!
  const ogItem = REGISTRY_ITEMS.find((item) => item.name === "og")!

  const primitiveCount = GLASS_PRIMITIVE_ITEMS.length
  const tokens = themeMode === "light" ? LATTE_TOKENS : MOCHA_TOKENS

  return (
    <section
      id="registry"
      aria-labelledby="registry-heading"
      className="grid gap-7 rounded-[28px] border border-white/10 bg-card/85 p-6 text-card-foreground md:p-8"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
            Hosted shadcn/ui registry · {REGISTRY_ITEMS.length} free items
          </p>
          <h2
            id="registry-heading"
            className="mt-1.5 font-sans text-[26px] font-medium leading-tight tracking-tight text-foreground md:text-[34px]"
          >
            Install every registry item in one command.
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/docs"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2 font-sans text-[13px] font-medium text-foreground transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span>Full docs &amp; props</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Band 1: Drop-in Free Glass Primitives (4x3 balanced grid, zero extra WebGL contexts) */}
      <div className="grid gap-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-background/60 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-foreground">
              Free Glass Primitives ({primitiveCount})
            </h3>
            <span className="rounded-full border border-[#a6e3a1]/30 bg-[#a6e3a1]/15 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#a6e3a1]">
              Auto-installs glass
            </span>
            <a
              href="#primitives"
              className="font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
            >
              Try live WebGL stage ↑
            </a>
          </div>
          <CopyCommand
            command={ALL_PRIMITIVES_INSTALL_CMD}
            compact
            label={`Copy install command for all ${primitiveCount} free glass primitives`}
            className="w-full lg:max-w-[540px]"
          />
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {/* 1. GlassCard */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-sans text-[19px] font-semibold text-foreground">
                      {glassCardItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {glassCardItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {glassCardItem.summary}
                  </p>
                </div>
                <Link
                  href="/docs#item-glass-card"
                  className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                >
                  <span>Docs</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#3b1757] via-[#1c3252] to-[#0f292e] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 -top-6 size-24 rounded-full bg-[#ff3d8b]/55 blur-sm"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 left-4 size-24 rounded-full bg-[#2ad4c9]/50 blur-sm"
                />
                <div className="relative rounded-2xl border border-white/25 bg-black/55 p-3.5 text-white shadow-lg backdrop-blur-md">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans text-[14px] font-semibold">GlassCard</span>
                    <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[10px]">
                      4 tones
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[12px] leading-snug text-white/85">
                    Header, title, description, action, content &amp; footer slots.
                  </p>
                </div>
              </div>
            </div>

            <CopyCommand
              command={glassCardItem.installCommand}
              label="Copy Glass Card install command"
            />
          </article>

          {/* 2. GlassNav */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-sans text-[19px] font-semibold text-foreground">
                      {glassNavItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {glassNavItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {glassNavItem.summary}
                  </p>
                </div>
                <Link
                  href="/docs#item-glass-nav"
                  className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                >
                  <span>Docs</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-r from-[#1a2744] via-[#2b1a44] to-[#12353d] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-4 top-0 size-24 rounded-full bg-[#ffb020]/50 blur-sm"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 right-4 size-24 rounded-full bg-[#7c3aed]/55 blur-sm"
                />
                <div className="relative flex items-center justify-between gap-2 rounded-full border border-white/25 bg-black/55 px-3 py-2 text-white shadow-lg backdrop-blur-md">
                  <span className="font-sans text-[12px] font-semibold">twelveux</span>
                  <div className="flex items-center gap-1 font-sans text-[11px]">
                    <span className="rounded-full bg-white/15 px-2 py-0.5 font-semibold">Home</span>
                    <span className="px-1.5 text-white/80">Docs</span>
                  </div>
                  <span className="rounded-full bg-primary/90 px-2.5 py-0.5 font-sans text-[11px] font-semibold text-primary-foreground">
                    Start
                  </span>
                </div>
                <p className="relative mt-2.5 font-mono text-[10px] text-white/80">
                  sticky · aria-current · asChild · 3 tones
                </p>
              </div>
            </div>

            <CopyCommand
              command={glassNavItem.installCommand}
              label="Copy Glass Nav install command"
            />
          </article>

          {/* 3. GlassButton */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-sans text-[19px] font-semibold text-foreground">
                      {glassButtonItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {glassButtonItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {glassButtonItem.summary}
                  </p>
                </div>
                <Link
                  href="/docs#item-glass-button"
                  className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                >
                  <span>Docs</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-tr from-[#131929] via-[#2b1742] to-[#0f383a] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-6 -top-5 size-24 rounded-full bg-[#2ad4c9]/50 blur-sm"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 right-4 size-24 rounded-full bg-[#ff3d8b]/50 blur-sm"
                />
                <div className="relative flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-xl border border-white/30 bg-primary/90 px-3 py-1.5 font-sans text-[12px] font-semibold text-primary-foreground shadow backdrop-blur-md">
                    Primary
                  </span>
                  <span className="inline-flex items-center rounded-full border border-white/25 bg-black/50 px-3 py-1.5 font-sans text-[12px] font-semibold text-white shadow backdrop-blur-md">
                    Default
                  </span>
                  <span className="inline-flex items-center rounded-lg border border-white/50 bg-black/35 px-3 py-1.5 font-sans text-[12px] font-semibold text-white shadow backdrop-blur-md">
                    Outline
                  </span>
                </div>
                <p className="relative mt-2.5 font-mono text-[10px] text-white/80">
                  4 variants · 4 sizes · matching SDF radius
                </p>
              </div>
            </div>

            <CopyCommand
              command={glassButtonItem.installCommand}
              label="Copy Glass Button install command"
            />
          </article>

          {/* 4. GlassDialog */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-sans text-[19px] font-semibold text-foreground">
                      {glassDialogItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {glassDialogItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {glassDialogItem.summary}
                  </p>
                </div>
                <Link
                  href="/docs#item-glass-dialog"
                  className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                >
                  <span>Docs</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#231942] via-[#13293d] to-[#1e1036] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-5 -bottom-5 size-24 rounded-full bg-[#ff3d8b]/50 blur-sm"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 -top-4 size-24 rounded-full bg-[#89b4fa]/45 blur-sm"
                />
                <div className="relative rounded-2xl border border-white/25 bg-black/65 p-3.5 text-white shadow-xl backdrop-blur-md">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-sans text-[13px] font-semibold">Refractive Modal</span>
                    <span
                      aria-hidden="true"
                      className="inline-flex size-5 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/80"
                    >
                      <X className="size-3" />
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[11px] leading-snug text-white/85">
                    0 WebGL contexts closed · focus trap · Escape
                  </p>
                </div>
              </div>
            </div>

            <CopyCommand
              command={glassDialogItem.installCommand}
              label="Copy Glass Dialog install command"
            />
          </article>

          {/* 5. GlassTabs */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-sans text-[19px] font-semibold text-foreground">
                      {glassTabsItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {glassTabsItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {glassTabsItem.summary}
                  </p>
                </div>
                <Link
                  href="/docs#item-glass-tabs"
                  className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                >
                  <span>Docs</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-r from-[#13293d] via-[#2b1a44] to-[#0f383a] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 top-0 size-24 rounded-full bg-[#2ad4c9]/50 blur-sm"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 left-4 size-24 rounded-full bg-[#ffb020]/45 blur-sm"
                />
                <div className="relative inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/60 p-1 text-[11px] shadow-lg backdrop-blur-md">
                  <span className="rounded-full bg-white px-2.5 py-1 font-sans font-semibold text-slate-950">
                    Optics
                  </span>
                  <span className="px-2.5 py-1 font-sans text-white/85">Tokens</span>
                  <span className="px-2.5 py-1 font-sans text-white/85">Motion</span>
                </div>
                <p className="relative mt-2.5 font-mono text-[10px] text-white/80">
                  1 WebGL bar · roving tabindex · vertical mode
                </p>
              </div>
            </div>

            <CopyCommand
              command={glassTabsItem.installCommand}
              label="Copy Glass Tabs install command"
            />
          </article>

          {/* 6. GlassBadge */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-sans text-[19px] font-semibold text-foreground">
                      {glassBadgeItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {glassBadgeItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {glassBadgeItem.summary}
                  </p>
                </div>
                <Link
                  href="/docs#item-glass-badge"
                  className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                >
                  <span>Docs</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-tr from-[#141e30] via-[#2b1742] to-[#123524] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 -top-5 size-24 rounded-full bg-[#a6e3a1]/40 blur-sm"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 right-4 size-24 rounded-full bg-[#ff3d8b]/45 blur-sm"
                />
                <div className="relative flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/45 bg-emerald-950/85 px-2.5 py-1 font-sans text-[11px] font-medium text-emerald-50 shadow backdrop-blur-md">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-300" />
                    Live
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-primary/95 px-2.5 py-1 font-sans text-[11px] font-medium text-primary-foreground shadow backdrop-blur-md">
                    Tailwind v4
                  </span>
                  <span className="inline-flex items-center rounded-full border border-amber-300/50 bg-amber-950/90 px-2.5 py-1 font-sans text-[11px] font-medium text-amber-50 shadow backdrop-blur-md">
                    Staged
                  </span>
                </div>
                <p className="relative mt-2.5 font-mono text-[10px] text-white/80">
                  6 AA variants · pulse dot · dismiss · staged
                </p>
              </div>
            </div>

            <CopyCommand
              command={glassBadgeItem.installCommand}
              label="Copy Glass Badge install command"
            />
          </article>

          {/* 7. GlassInput */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-sans text-[19px] font-semibold text-foreground">
                      {glassInputItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {glassInputItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {glassInputItem.summary}
                  </p>
                </div>
                <Link
                  href="/docs#item-glass-input"
                  className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                >
                  <span>Docs</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#162238] via-[#2b1742] to-[#113136] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-5 -top-5 size-24 rounded-full bg-[#89b4fa]/45 blur-sm"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 left-4 size-24 rounded-full bg-[#94e2d5]/45 blur-sm"
                />
                <div className="relative space-y-1.5">
                  <span className="block font-sans text-[11px] font-medium text-white">
                    Workspace slug
                  </span>
                  <div className="rounded-xl border border-white/25 bg-black/70 px-3 py-2 font-sans text-[12px] text-white/90 shadow backdrop-blur-md">
                    twelveux-app
                  </div>
                </div>
                <p className="relative mt-2.5 font-mono text-[10px] text-white/80">
                  Input · Textarea · Radix Label · aria-invalid
                </p>
              </div>
            </div>

            <CopyCommand
              command={glassInputItem.installCommand}
              label="Copy Glass Input install command"
            />
          </article>

          {/* 8. GlassSwitch */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-sans text-[19px] font-semibold text-foreground">
                      {glassSwitchItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {glassSwitchItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {glassSwitchItem.summary}
                  </p>
                </div>
                <Link
                  href="/docs#item-glass-switch"
                  className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                >
                  <span>Docs</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-tr from-[#131929] via-[#1f294a] to-[#0f383a] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 -top-5 size-24 rounded-full bg-[#cba6f7]/45 blur-sm"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 right-4 size-24 rounded-full bg-[#2ad4c9]/45 blur-sm"
                />
                <div className="relative flex items-center justify-between gap-3 rounded-xl border border-white/20 bg-black/55 px-3 py-2 text-white shadow backdrop-blur-md">
                  <span className="font-sans text-[12px] font-medium">Live WebGL</span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-6 w-11 items-center rounded-full border border-white/30 bg-primary/95 p-0.5"
                  >
                    <span className="size-4.5 translate-x-5 rounded-full bg-primary-foreground shadow-xs" />
                  </span>
                </div>
                <p className="relative mt-2.5 font-mono text-[10px] text-white/80">
                  role=&quot;switch&quot; · 44px touchTarget · 0 extra deps
                </p>
              </div>
            </div>

            <CopyCommand
              command={glassSwitchItem.installCommand}
              label="Copy Glass Switch install command"
            />
          </article>

          {/* 9. GlassSheet */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-sans text-[19px] font-semibold text-foreground">
                      {glassSheetItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {glassSheetItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {glassSheetItem.summary}
                  </p>
                </div>
                <Link
                  href="/docs#item-glass-sheet"
                  className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                >
                  <span>Docs</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#231942] via-[#13293d] to-[#1a1333] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-4 -top-4 size-24 rounded-full bg-[#ff3d8b]/45 blur-sm"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 right-4 size-24 rounded-full bg-[#89b4fa]/45 blur-sm"
                />
                <div className="relative flex justify-end">
                  <div className="w-[78%] rounded-xl border border-white/25 bg-black/68 p-3 text-white shadow-xl backdrop-blur-md">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-sans text-[12px] font-semibold">Inspector Sheet</span>
                      <span
                        aria-hidden="true"
                        className="inline-flex size-5 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/80"
                      >
                        <X className="size-3" />
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[10px] text-white/80">
                      right · left · top · bottom
                    </p>
                  </div>
                </div>
                <p className="relative mt-2.5 font-mono text-[10px] text-white/80">
                  0 WebGL closed · safe-area insets · 44px close
                </p>
              </div>
            </div>

            <CopyCommand
              command={glassSheetItem.installCommand}
              label="Copy Glass Sheet install command"
            />
          </article>

          {/* 10. GlassPopover */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-sans text-[19px] font-semibold text-foreground">
                      {glassPopoverItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {glassPopoverItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {glassPopoverItem.summary}
                  </p>
                </div>
                <Link
                  href="/docs#item-glass-popover"
                  className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                >
                  <span>Docs</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#1d1c3a] via-[#13293d] to-[#1a1333] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 -top-4 size-24 rounded-full bg-[#cba6f7]/45 blur-sm"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 left-4 size-24 rounded-full bg-[#2ad4c9]/45 blur-sm"
                />
                <div className="relative space-y-2">
                  <span className="inline-flex rounded-lg border border-white/25 bg-white/15 px-2.5 py-1 font-sans text-[11px] font-semibold text-white">
                    Surface options ▾
                  </span>
                  <div className="rounded-xl border border-white/25 bg-black/72 p-2.5 text-white shadow-lg backdrop-blur-md">
                    <p className="font-sans text-[11px] font-semibold">Anchored Popover</p>
                    <p className="font-mono text-[10px] text-white/80">
                      auto-flip · Esc · outside-click · 0 WebGL closed
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <CopyCommand
              command={glassPopoverItem.installCommand}
              label="Copy Glass Popover install command"
            />
          </article>

          {/* 11. GlassSelect */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-sans text-[19px] font-semibold text-foreground">
                      {glassSelectItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {glassSelectItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {glassSelectItem.summary}
                  </p>
                </div>
                <Link
                  href="/docs#item-glass-select"
                  className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                >
                  <span>Docs</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-tr from-[#132238] via-[#261a42] to-[#113338] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-4 -top-4 size-24 rounded-full bg-[#89b4fa]/45 blur-sm"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 right-4 size-24 rounded-full bg-[#a6e3a1]/40 blur-sm"
                />
                <div className="relative space-y-1.5">
                  <div className="flex items-center justify-between rounded-xl border border-white/30 bg-black/72 px-3 py-2 font-sans text-[12px] text-white shadow backdrop-blur-md">
                    <span>Liquid Prism (IOR 1.75)</span>
                    <span aria-hidden="true" className="text-[10px] opacity-80">▾</span>
                  </div>
                  <p className="font-mono text-[10px] text-white/80">
                    role=&quot;combobox&quot; · Arrow/Home/End/Typeahead · 44px
                  </p>
                </div>
              </div>
            </div>

            <CopyCommand
              command={glassSelectItem.installCommand}
              label="Copy Glass Select install command"
            />
          </article>

          {/* 12. GlassTooltip */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-sans text-[19px] font-semibold text-foreground">
                      {glassTooltipItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {glassTooltipItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {glassTooltipItem.summary}
                  </p>
                </div>
                <Link
                  href="/docs#item-glass-tooltip"
                  className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                >
                  <span>Docs</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#141e30] via-[#2b1742] to-[#0f2e34] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 top-0 size-24 rounded-full bg-[#94e2d5]/45 blur-sm"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 left-4 size-24 rounded-full bg-[#ff3d8b]/45 blur-sm"
                />
                <div className="relative flex flex-col items-start gap-2">
                  <div className="rounded-xl border border-white/25 bg-black/82 px-3 py-1.5 font-sans text-[11px] font-medium text-white shadow backdrop-blur-md">
                    role=&quot;tooltip&quot; · hoverable · Esc dismiss
                  </div>
                  <span className="rounded-lg border border-white/25 bg-white/10 px-2.5 py-1 font-mono text-[10px] text-white/90">
                    aria-describedby · 0.0px CLS
                  </span>
                </div>
              </div>
            </div>

            <CopyCommand
              command={glassTooltipItem.installCommand}
              label="Copy Glass Tooltip install command"
            />
          </article>
        </div>
      </div>

      {/* Starter Blocks Spotlight (3 composed registry:block items, zero WebGL canvases) */}
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Starter Blocks (3 Copy-Paste &amp; shadcn add Blocks)
          </h3>
          <Link
            href="/docs#wave5-demo"
            className="inline-flex items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
          >
            <span>Try interactive Wave 5 blocks + theme preview</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {[
            {
              item: glassCommandPaletteItem,
              badge: "Composes 4 primitives",
              composition:
                "GlassDialog · GlassInput · GlassBadge · GlassButton (staged search · opt-in ⌘K)",
              docsHash: "/docs#item-glass-command-palette",
            },
            {
              item: glassSettingsShellItem,
              badge: "Composes 7 primitives",
              composition:
                "GlassCard · GlassTabs · GlassInput · GlassSelect · GlassSwitch · GlassButton · GlassBadge",
              docsHash: "/docs#item-glass-settings-shell",
            },
            {
              item: glassFormDrawerItem,
              badge: "Composes 6 primitives",
              composition:
                "GlassSheet · GlassInput · GlassSelect · GlassSwitch · GlassButton · GlassBadge",
              docsHash: "/docs#item-glass-form-drawer",
            },
          ].map(({ item, badge, composition, docsHash }) => (
            <article
              key={item.name}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-primary/25 bg-background/85 p-5"
            >
              <div className="min-w-0 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-sans text-[19px] font-semibold text-foreground">
                      {item.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {item.type}
                    </span>
                  </div>
                  <Link
                    href={docsHash}
                    className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                  >
                    <span>Docs</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
                <span className="inline-flex rounded-full border border-[#a6e3a1]/30 bg-[#a6e3a1]/15 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#a6e3a1]">
                  {badge}
                </span>
                <p className="font-sans text-[13px] leading-relaxed text-muted-foreground">
                  {item.summary}
                </p>
                <p className="font-mono text-[11px] leading-relaxed text-white/75">
                  {composition}
                </p>
              </div>
              <CopyCommand
                command={item.installCommand}
                label={`Copy ${item.title} install command`}
              />
            </article>
          ))}
        </div>
      </div>

      {/* Band 2: Core Engine, Type, Theme & Kit (2x2 balanced grid) */}
      <div className="grid gap-4">
        <h3 className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Core Engine, Typeface, Theme &amp; Kit
        </h3>
        <div className="grid gap-5 lg:grid-cols-2">
          {/* 1. Glass */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-sans text-[20px] font-semibold text-foreground">
                      {glassItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {glassItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {glassItem.summary}
                  </p>
                </div>
                <a
                  href="#scene"
                  className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                >
                  <span>Live controls</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#14081c] p-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-8 -top-8 size-32 rounded-full bg-[#ff3d8b]/70 blur-sm"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 right-6 size-36 rounded-full bg-[#2ad4c9]/65 blur-sm"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 top-2 size-24 rounded-full bg-[#ffb020]/60 blur-sm"
                />
                <div className="relative flex flex-wrap items-center justify-between gap-4">
                  <div className="rounded-2xl border border-white/30 bg-black/50 px-4 py-3 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_10px_28px_rgba(0,0,0,0.4)] backdrop-blur-md">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/85">
                      Glass · GlassText · GlassStage
                    </p>
                    <p className="mt-1 font-sans text-[15px] font-medium text-white">
                      Exact pen.dev glass.glsl · WebGL2 + SDF
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href="#scene"
                      className="rounded-full border border-white/25 bg-black/50 px-3 py-1.5 font-sans text-[12px] font-medium text-white hover:bg-black/65"
                    >
                      Tune hero lens ↑
                    </a>
                    <Link
                      href="/kit"
                      className="rounded-full border border-white/25 bg-black/50 px-3 py-1.5 font-sans text-[12px] font-medium text-white hover:bg-black/65"
                    >
                      Open GlassStage →
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <CopyCommand
              command={glassItem.installCommand}
              label="Copy Glass install command"
            />
          </article>

          {/* 2. Max */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-sans text-[20px] font-semibold text-foreground">
                      {maxItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {maxItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {maxItem.summary}
                  </p>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-white/10 bg-card/80 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1" role="group" aria-label="Max font weights">
                    {MAX_WEIGHTS.map((entry) => (
                      <button
                        key={entry.weight}
                        type="button"
                        aria-pressed={maxWeight === entry.weight}
                        onClick={() => setMaxWeight(entry.weight)}
                        className={
                          maxWeight === entry.weight
                            ? "rounded-md bg-primary px-2 py-1 font-mono text-[11px] font-semibold text-primary-foreground forced-colors:underline"
                            : "rounded-md bg-white/8 px-2 py-1 font-mono text-[11px] text-muted-foreground hover:bg-white/15 hover:text-foreground"
                        }
                      >
                        {entry.weight}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-pressed={maxItalic}
                    onClick={() => setMaxItalic((v) => !v)}
                    className={
                      maxItalic
                        ? "rounded-md bg-accent px-2.5 py-1 font-sans text-[11px] font-semibold italic text-accent-foreground forced-colors:underline"
                        : "rounded-md bg-white/8 px-2.5 py-1 font-sans text-[11px] italic text-muted-foreground hover:bg-white/15 hover:text-foreground"
                    }
                  >
                    Italic
                  </button>
                </div>

                <label className="block">
                  <span className="sr-only">Type sample text to preview Max typeface</span>
                  <input
                    type="text"
                    value={specimen}
                    onChange={(e) => setSpecimen(e.target.value)}
                    style={{
                      fontFamily: "max, ui-sans-serif, system-ui, sans-serif",
                      fontWeight: maxWeight,
                      fontStyle: maxItalic ? "italic" : "normal",
                    }}
                    className="w-full rounded-lg border border-white/10 bg-background px-3 py-2 text-[22px] leading-snug text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  />
                </label>

                <p className="font-mono text-[11px] text-muted-foreground">
                  Weight {maxWeight} ({MAX_WEIGHTS.find((w) => w.weight === maxWeight)?.label}) ·{" "}
                  {maxItalic ? "italic" : "roman"} · 16 hosted WOFF faces
                </p>
              </div>
            </div>

            <CopyCommand
              command={maxItem.installCommand}
              label="Copy Max typeface install command"
            />
          </article>

          {/* 3. Theme */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-sans text-[20px] font-semibold text-foreground">
                      {themeItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {themeItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {themeItem.summary}
                  </p>
                </div>
                <div
                  className="inline-flex shrink-0 rounded-lg border border-white/15 bg-card p-0.5"
                  role="group"
                  aria-label="Preview palette mode"
                >
                  <button
                    type="button"
                    aria-pressed={themeMode === "light"}
                    onClick={() => setThemeMode("light")}
                    className={
                      themeMode === "light"
                        ? "inline-flex items-center gap-1 rounded-md bg-primary px-2 py-1 font-sans text-[11px] font-medium text-primary-foreground forced-colors:underline"
                        : "inline-flex items-center gap-1 rounded-md px-2 py-1 font-sans text-[11px] text-muted-foreground hover:text-foreground"
                    }
                  >
                    <Sun className="size-3.5" aria-hidden="true" />
                    <span>Latte</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={themeMode === "dark"}
                    onClick={() => setThemeMode("dark")}
                    className={
                      themeMode === "dark"
                        ? "inline-flex items-center gap-1 rounded-md bg-primary px-2 py-1 font-sans text-[11px] font-medium text-primary-foreground forced-colors:underline"
                        : "inline-flex items-center gap-1 rounded-md px-2 py-1 font-sans text-[11px] text-muted-foreground hover:text-foreground"
                    }
                  >
                    <Moon className="size-3.5" aria-hidden="true" />
                    <span>Mocha</span>
                  </button>
                </div>
              </div>

              <div
                className="rounded-xl border p-4 transition-colors"
                style={{
                  backgroundColor: themeMode === "light" ? "#eff1f5" : "#1e1e2e",
                  color: themeMode === "light" ? "#4c4f69" : "#cdd6f4",
                  borderColor: themeMode === "light" ? "#bcc0cc" : "#45475a",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                  <p className="font-sans text-[15px] font-semibold">
                    {themeMode === "light" ? "Catppuccin Latte (light)" : "Catppuccin Mocha (dark)"}
                  </p>
                  <span
                    className="rounded-md px-2.5 py-1 font-mono text-[11px] font-medium"
                    style={{
                      backgroundColor: themeMode === "light" ? "#1e66f5" : "#89b4fa",
                      color: themeMode === "light" ? "#eff1f5" : "#11111b",
                    }}
                  >
                    φ = 1.618 scale
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {tokens.map((token) => (
                    <div
                      key={token.name}
                      className="rounded-lg border p-2"
                      style={{
                        backgroundColor: themeMode === "light" ? "#e6e9ef" : "#181825",
                        borderColor: themeMode === "light" ? "#bcc0cc" : "#45475a",
                      }}
                    >
                      <div
                        className="h-6 w-full rounded"
                        style={{ backgroundColor: token.hex }}
                        aria-hidden="true"
                      />
                      <p className="mt-1.5 truncate font-mono text-[10px] font-medium">
                        {token.name}
                      </p>
                      <p className="font-mono text-[9px] opacity-75">{token.hex}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <CopyCommand
              command={themeItem.installCommand}
              label="Copy twelveux theme install command"
            />
          </article>

          {/* 4. OG & Glass Kit */}
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-sans text-[20px] font-semibold text-foreground">
                      {ogItem.title}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {ogItem.type}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-muted-foreground">
                    {ogItem.summary}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    href="/og"
                    className="font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                  >
                    /og
                  </Link>
                  <span className="text-muted-foreground" aria-hidden="true">
                    ·
                  </span>
                  <Link
                    href="/kit"
                    className="font-sans text-[12px] font-medium text-primary underline-offset-4 hover:underline"
                  >
                    /kit
                  </Link>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-white/15 bg-gradient-to-b from-[#30333a] to-[#17181c] p-4 text-[#d8d8d8]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOgOn((v) => !v)}
                    aria-pressed={ogOn}
                    className="min-h-8 rounded-md border border-[#b8b8b8] bg-gradient-to-b from-white to-[#e6e6e6] px-3 py-1 font-sans text-[12px] font-medium text-[#222] shadow-sm hover:text-[#e2187a]"
                  >
                    {ogOn ? "active · on" : "classic · off"}
                  </button>
                  <div className="flex flex-1 items-center gap-2">
                    <label className="sr-only" htmlFor="og-preview-slider">
                      OG kit preview slider
                    </label>
                    <input
                      id="og-preview-slider"
                      type="range"
                      min={0}
                      max={100}
                      value={ogSlider}
                      onChange={(e) => setOgSlider(Number(e.target.value))}
                      className="h-6 w-full accent-[#14b7e6]"
                    />
                    <span className="w-8 rounded bg-white px-1.5 py-0.5 text-center font-mono text-[11px] text-[#222]">
                      {ogSlider}
                    </span>
                  </div>
                </div>

                <div className="overflow-hidden rounded-md border border-black/40 bg-white text-[#222] shadow">
                  <div className="flex bg-[#1b1c1f]" role="tablist" aria-label="OG preview tabs">
                    {(["Tab 01", "Tab 02", "Tab 03"] as const).map((item) => (
                      <button
                        key={item}
                        type="button"
                        role="tab"
                        aria-selected={ogTab === item}
                        onClick={() => setOgTab(item)}
                        className={
                          ogTab === item
                            ? "bg-white px-3 py-1.5 font-sans text-[12px] font-medium text-[#222]"
                            : "px-3 py-1.5 font-sans text-[12px] text-[#d8d8d8] hover:text-white"
                        }
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 font-sans text-[12px]" role="tabpanel">
                    <span>
                      {ogTab === "Tab 01" && "2009–2012 beveled controls + calendar + accordions."}
                      {ogTab === "Tab 02" && "Auto-installs Glass for the live /kit GlassStage skin."}
                      {ogTab === "Tab 03" && "Works standalone in Next.js App Router or Vite."}
                    </span>
                    <Link
                      href="/og"
                      className="font-medium text-[#1468b8] underline-offset-4 hover:underline"
                    >
                      Launch full showcase →
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <CopyCommand
              command={ogItem.installCommand}
              label="Copy OG showcase install command"
            />
          </article>
        </div>
      </div>
    </section>
  )
}
