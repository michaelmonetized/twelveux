"use client"

import * as React from "react"
import { Info, SlidersHorizontal } from "lucide-react"

import { CopyCommand } from "@/components/copy-command"
import { REGISTRY_ITEMS } from "@/lib/registry-meta"
import {
  GlassFormDrawer,
  type GlassFormDrawerValues,
} from "@/registry/twelveux/blocks/glass-form-drawer"
import { GlassLabel } from "@/registry/twelveux/glass-input"
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverTrigger,
} from "@/registry/twelveux/glass-popover"
import {
  GlassSelect,
  GlassSelectContent,
  GlassSelectGroup,
  GlassSelectItem,
  GlassSelectLabel,
  GlassSelectTrigger,
  GlassSelectValue,
  type GlassSelectTone,
} from "@/registry/twelveux/glass-select"
import {
  GlassTooltip,
  GlassTooltipContent,
  GlassTooltipTrigger,
} from "@/registry/twelveux/glass-tooltip"

const PANEL_TONE_CLASSES: Record<GlassSelectTone, string> = {
  dark: "border-white/15 bg-black/62 text-white",
  light: "border-slate-900/15 bg-white/88 text-slate-900",
  surface: "border-border bg-card/96 text-card-foreground",
}

const MUTED_TONE_CLASSES: Record<GlassSelectTone, string> = {
  dark: "text-white/80",
  light: "text-slate-700",
  surface: "text-muted-foreground",
}

const ERROR_TONE_CLASSES: Record<GlassSelectTone, string> = {
  dark: "text-rose-300",
  light: "text-rose-700",
  surface: "text-destructive",
}

const WAVE4_ITEMS = REGISTRY_ITEMS.filter(
  (item) =>
    item.name === "glass-popover" ||
    item.name === "glass-select" ||
    item.name === "glass-tooltip" ||
    item.name === "glass-form-drawer"
)

export type DocsWave4ShowcaseProps = {
  previewTheme?: "dark" | "light"
  portalContainer?: HTMLElement | null
}

export function DocsWave4Showcase({
  portalContainer,
}: DocsWave4ShowcaseProps = {}) {
  const [tone, setTone] = React.useState<GlassSelectTone>("dark")
  const [preset, setPreset] = React.useState("liquid-prism")
  const [selectInvalid, setSelectInvalid] = React.useState(false)
  const [selectDisabled, setSelectDisabled] = React.useState(false)
  const [popoverOpen, setPopoverOpen] = React.useState(false)
  const [popoverDensity, setPopoverDensity] = React.useState<"comfortable" | "compact">(
    "comfortable"
  )
  const [lastSaved, setLastSaved] = React.useState<GlassFormDrawerValues | null>(null)

  const selectErrorId = "docs-wave4-select-error"
  const primaryFocusOutline =
    tone === "light"
      ? "focus-visible:outline-slate-900"
      : "focus-visible:outline-primary"

  return (
    <section
      id="wave4-demo"
      aria-labelledby="wave4-demo-heading"
      className="grid min-w-0 grid-cols-1 gap-6 rounded-[24px] border border-border bg-card p-5 text-card-foreground md:p-7"
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
            Interactive Wave 4 Primitives &amp; Starter Block
          </p>
          <h2
            id="wave4-demo-heading"
            className="mt-1 font-sans text-[24px] font-medium leading-tight text-foreground"
          >
            Try GlassPopover, GlassSelect, GlassTooltip &amp; GlassFormDrawer live
          </h2>
          <p className="mt-1 max-w-2xl font-sans text-[14px] leading-relaxed text-muted-foreground">
            Zero new npm dependencies. Test keyboard listbox navigation, anchored popovers,
            WCAG 1.4.13 hover/focus tooltips, and the copy-paste Form+Drawer starter block over
            live photography.
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Wave 4 surface tone"
        >
          {(["dark", "light", "surface"] as const).map((nextTone) => (
            <button
              key={nextTone}
              type="button"
              aria-pressed={tone === nextTone}
              onClick={() => setTone(nextTone)}
              className={
                tone === nextTone
                  ? "inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-primary px-3.5 py-2 font-mono text-[12px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:underline"
                  : "inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-input bg-background px-3.5 py-2 font-mono text-[12px] text-foreground hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              }
            >
              {nextTone}
            </button>
          ))}
        </div>
      </div>

      {/* Live photo scene container: strictly <=2 WebGL contexts closed (GlassSelectTrigger + GlassFormDrawer trigger) */}
      <div
        data-glass-over-scene
        className="relative isolate overflow-hidden rounded-[22px] border border-border"
      >
        <img
          data-glass-scene
          src="/scene.jpg"
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-black/25" />

        <div className="relative grid min-w-0 grid-cols-1 gap-5 p-4 md:grid-cols-2 md:p-6">
          {/* Left panel: GlassSelect (1 WebGL context closed) */}
          <div
            className={`grid min-w-0 grid-cols-1 gap-4 rounded-2xl border p-4 backdrop-blur-sm sm:p-5 ${PANEL_TONE_CLASSES[tone]}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-sans text-[16px] font-semibold">
                GlassSelect
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={selectInvalid}
                  onClick={() => setSelectInvalid((v) => !v)}
                  className={
                    selectInvalid
                      ? `inline-flex min-h-11 items-center rounded-lg bg-primary px-3 py-1.5 font-mono text-[11px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 ${primaryFocusOutline} forced-colors:border forced-colors:border-[Highlight] forced-colors:underline`
                      : "inline-flex min-h-11 items-center rounded-lg border border-current/25 bg-current/10 px-3 py-1.5 font-mono text-[11px] text-current hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                  }
                >
                  {selectInvalid ? "Invalid: on" : "Test invalid"}
                </button>
                <button
                  type="button"
                  aria-pressed={selectDisabled}
                  onClick={() => setSelectDisabled((v) => !v)}
                  className={
                    selectDisabled
                      ? `inline-flex min-h-11 items-center rounded-lg bg-primary px-3 py-1.5 font-mono text-[11px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 ${primaryFocusOutline} forced-colors:border forced-colors:border-[Highlight] forced-colors:underline`
                      : "inline-flex min-h-11 items-center rounded-lg border border-current/25 bg-current/10 px-3 py-1.5 font-mono text-[11px] text-current hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                  }
                >
                  {selectDisabled ? "Disabled: on" : "Test disabled"}
                </button>
              </div>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-1.5">
              <GlassLabel
                htmlFor="docs-wave4-select"
                tone={tone}
                disabled={selectDisabled}
              >
                Refractive material preset
              </GlassLabel>
              <GlassSelect
                value={preset}
                onValueChange={setPreset}
                disabled={selectDisabled}
                tone={tone}
              >
                <GlassSelectTrigger
                  id="docs-wave4-select"
                  aria-invalid={selectInvalid ? true : undefined}
                  aria-describedby={selectInvalid ? selectErrorId : undefined}
                >
                  <GlassSelectValue placeholder="Choose a glass preset" />
                </GlassSelectTrigger>
                <GlassSelectContent tone={tone} container={portalContainer}>
                  <GlassSelectGroup>
                    <GlassSelectLabel>Free shader presets</GlassSelectLabel>
                    <GlassSelectItem value="liquid-prism">Liquid Prism (IOR 1.75)</GlassSelectItem>
                    <GlassSelectItem value="soft-frost">Soft Frost (IOR 1.45)</GlassSelectItem>
                    <GlassSelectItem value="deep-lens">Deep Lens (IOR 1.90)</GlassSelectItem>
                    <GlassSelectItem value="experimental" disabled>
                      Experimental Caustics (disabled)
                    </GlassSelectItem>
                  </GlassSelectGroup>
                </GlassSelectContent>
              </GlassSelect>
              {selectInvalid ? (
                <p
                  id={selectErrorId}
                  role="alert"
                  className={`font-sans text-[12px] font-medium ${ERROR_TONE_CLASSES[tone]}`}
                >
                  Choose a valid optical preset (invalid state preview active).
                </p>
              ) : (
                <p className={`font-mono text-[11px] ${MUTED_TONE_CLASSES[tone]}`}>
                  Selected value: {preset} · ArrowUp/Down, Home/End, typeahead, Enter &amp; Escape
                </p>
              )}
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-3 border-t border-current/15 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-sans text-[16px] font-semibold">
                  GlassPopover &amp; GlassTooltip
                </h3>
                <span className={`font-mono text-[11px] ${MUTED_TONE_CLASSES[tone]}`}>
                  0 WebGL contexts closed
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <GlassPopover open={popoverOpen} onOpenChange={setPopoverOpen}>
                  <GlassPopoverTrigger
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-current/25 bg-current/10 px-4 py-2 font-sans text-[13px] font-semibold text-current transition-colors hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                  >
                    <SlidersHorizontal className="size-4" aria-hidden="true" />
                    <span>Open GlassPopover</span>
                  </GlassPopoverTrigger>
                  <GlassPopoverContent tone={tone} side="bottom" align="start" container={portalContainer}>
                    <div className="space-y-1">
                      <p className="font-sans text-[14px] font-semibold">
                        Anchored surface density
                      </p>
                      <p className="font-sans text-[12px] opacity-85">
                        Esc or outside click dismisses and restores focus to the trigger.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Popover density">
                      {(["comfortable", "compact"] as const).map((option) => (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={popoverDensity === option}
                          onClick={() => setPopoverDensity(option)}
                          className={
                            popoverDensity === option
                              ? `inline-flex min-h-11 items-center rounded-lg bg-primary px-3 py-1.5 font-mono text-[12px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 ${primaryFocusOutline} forced-colors:border forced-colors:border-[Highlight] forced-colors:underline`
                              : "inline-flex min-h-11 items-center rounded-lg border border-current/25 bg-current/10 px-3 py-1.5 font-mono text-[12px] text-current hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                          }
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                    <div className="flex justify-end">
                      <GlassPopoverClose className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-current/25 bg-current/10 px-4 py-1.5 font-sans text-[12px] font-semibold text-current hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
                        Close popover
                      </GlassPopoverClose>
                    </div>
                  </GlassPopoverContent>
                </GlassPopover>

                <GlassTooltip delayDuration={150}>
                  <GlassTooltipTrigger className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-current/25 bg-current/10 px-4 py-2 font-sans text-[13px] font-medium text-current transition-colors hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
                    <Info className="size-4" aria-hidden="true" />
                    <span>Hover or focus tooltip</span>
                  </GlassTooltipTrigger>
                  <GlassTooltipContent side="top" tone={tone} container={portalContainer}>
                    WCAG 1.4.13 hoverable tooltip · 0.0px CLS · press Escape to dismiss.
                  </GlassTooltipContent>
                </GlassTooltip>
              </div>
              <p className={`font-mono text-[11px] ${MUTED_TONE_CLASSES[tone]}`}>
                Popover density: {popoverDensity} · Tooltip opens instantly on keyboard focus
              </p>
            </div>
          </div>

          {/* Right panel: GlassFormDrawer starter block (1 WebGL context closed: GlassButton trigger) */}
          <div
            className={`flex min-w-0 flex-col justify-between gap-5 rounded-2xl border p-4 backdrop-blur-sm sm:p-5 ${PANEL_TONE_CLASSES[tone]}`}
          >
            <div className="grid min-w-0 grid-cols-1 gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-sans text-[16px] font-semibold">
                  GlassFormDrawer Block
                </h3>
                <span className="rounded-full border border-current/25 bg-current/10 px-2.5 py-0.5 font-mono text-[11px]">
                  registry:block
                </span>
              </div>
              <p className={`font-sans text-[13px] leading-relaxed ${MUTED_TONE_CLASSES[tone]}`}>
                Copy-paste starter block composing{" "}
                <code className="font-mono text-[11px]">GlassSheet</code>,{" "}
                <code className="font-mono text-[11px]">GlassInput</code>,{" "}
                <code className="font-mono text-[11px]">GlassSelect</code>,{" "}
                <code className="font-mono text-[11px]">GlassSwitch</code>,{" "}
                <code className="font-mono text-[11px]">GlassButton</code>, and{" "}
                <code className="font-mono text-[11px]">GlassBadge</code> with staged inner
                controls (zero nested WebGL contexts).
              </p>

              <div className="rounded-xl border border-current/15 bg-current/5 p-3.5 font-mono text-[11px] leading-relaxed">
                {lastSaved ? (
                  <p>
                    Last saved: <strong>{lastSaved.workspaceName}</strong> · channel{" "}
                    <strong>{lastSaved.channel}</strong> · refraction{" "}
                    <strong>{lastSaved.liveRefraction ? "on" : "off"}</strong>
                  </p>
                ) : (
                  <p className={MUTED_TONE_CLASSES[tone]}>
                    Open the drawer to test validation, GlassSelect inside GlassSheet, Escape
                    layering, and form submission.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-current/15 pt-4">
              <GlassFormDrawer
                side="right"
                tone={tone}
                container={portalContainer}
                triggerLabel="Launch GlassFormDrawer"
                onSubmit={(values) => setLastSaved(values)}
              />
              <span className={`font-mono text-[11px] ${MUTED_TONE_CLASSES[tone]}`}>
                6 primitives auto-installed
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Wave 4 one-click install commands (direct URL + @twelveux namespace, >=44px Copy targets) */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        {WAVE4_ITEMS.map((item) => (
          <div
            key={item.name}
            className="grid min-w-0 grid-cols-1 gap-2.5 rounded-2xl border border-border bg-background p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <a
                href={`#item-${item.name}`}
                className="font-sans text-[15px] font-semibold text-foreground hover:text-primary hover:underline underline-offset-4"
              >
                {item.title}
              </a>
              <span className="font-mono text-[11px] text-muted-foreground">
                {item.name}
              </span>
            </div>
            <CopyCommand
              command={item.installCommand}
              touchTarget
              label={`Copy ${item.title} direct URL install command`}
            />
            <CopyCommand
              command={item.namespaceCommand}
              touchTarget
              label={`Copy ${item.title} @twelveux namespace install command`}
            />
          </div>
        ))}
      </div>
    </section>
  )
}
