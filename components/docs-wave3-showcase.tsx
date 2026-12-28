"use client"

import * as React from "react"
import { PanelRightOpen } from "lucide-react"

import { CopyCommand } from "@/components/copy-command"
import { REGISTRY_ITEMS, SITE_URL } from "@/lib/registry-meta"
import {
  GlassInput,
  GlassLabel,
  GlassTextarea,
  type GlassInputTone,
} from "@/registry/twelveux/glass-input"
import {
  GlassSheet,
  GlassSheetClose,
  GlassSheetContent,
  GlassSheetDescription,
  GlassSheetFooter,
  GlassSheetHeader,
  GlassSheetTitle,
  GlassSheetTrigger,
  type GlassSheetSide,
} from "@/registry/twelveux/glass-sheet"
import { GlassSwitch } from "@/registry/twelveux/glass-switch"

const PANEL_TONE_CLASSES: Record<GlassInputTone, string> = {
  dark: "border-white/15 bg-black/60 text-white",
  light: "border-slate-900/15 bg-white/85 text-slate-900",
  surface: "border-border bg-card/96 text-card-foreground",
}

const MUTED_TONE_CLASSES: Record<GlassInputTone, string> = {
  dark: "text-white/80",
  light: "text-slate-700",
  surface: "text-muted-foreground",
}

const ERROR_TONE_CLASSES: Record<GlassInputTone, string> = {
  dark: "text-rose-300",
  light: "text-rose-700",
  surface: "text-destructive",
}

const WAVE3_ITEMS = REGISTRY_ITEMS.filter(
  (item) =>
    item.name === "glass-input" ||
    item.name === "glass-switch" ||
    item.name === "glass-sheet"
)

export type DocsWave3ShowcaseProps = {
  previewTheme?: "dark" | "light"
  portalContainer?: HTMLElement | null
}

export function DocsWave3Showcase({
  portalContainer,
}: DocsWave3ShowcaseProps = {}) {
  const [tone, setTone] = React.useState<GlassInputTone>("dark")
  const [name, setName] = React.useState("twelveux-app")
  const [notes, setNotes] = React.useState(
    "Refractive fields and drawers built on pen.dev glass.glsl."
  )
  const [refractionEnabled, setRefractionEnabled] = React.useState(true)
  const [simulateInvalid, setSimulateInvalid] = React.useState(false)
  const [disableControls, setDisableControls] = React.useState(false)
  const [sheetSide, setSheetSide] = React.useState<GlassSheetSide>("right")
  const [sheetOpen, setSheetOpen] = React.useState(false)

  const inputErrorId = "docs-wave3-input-error"
  const isInvalid = simulateInvalid || name.trim().length === 0
  const primaryFocusOutline =
    tone === "light"
      ? "focus-visible:outline-slate-900"
      : "focus-visible:outline-primary"

  return (
    <section
      id="wave3-demo"
      aria-labelledby="wave3-demo-heading"
      className="grid min-w-0 grid-cols-1 gap-6 rounded-[24px] border border-border bg-card p-5 text-card-foreground md:p-7"
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
            Interactive Wave 3 Primitives
          </p>
          <h2
            id="wave3-demo-heading"
            className="mt-1 font-sans text-[24px] font-medium leading-tight text-foreground"
          >
            Try GlassInput, GlassSwitch &amp; GlassSheet live
          </h2>
          <p className="mt-1 max-w-2xl font-sans text-[14px] leading-relaxed text-muted-foreground">
            Test keyboard navigation, invalid and disabled form states, controlled switches, and
            four-edge slide-over drawers over live photography.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Wave 3 surface tone">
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

      {/* Live photo scene container: strictly 3 WebGL contexts closed (Input + Textarea + Switch), 4 open (+ Sheet) */}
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
          {/* Left panel: GlassInput + GlassTextarea + GlassLabel (non-glass scrim panel, zero nesting) */}
          <div
            className={`grid min-w-0 grid-cols-1 gap-4 rounded-2xl border p-4 backdrop-blur-sm sm:p-5 ${PANEL_TONE_CLASSES[tone]}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-sans text-[16px] font-semibold">
                GlassInput &amp; GlassTextarea
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={simulateInvalid}
                  onClick={() => setSimulateInvalid((v) => !v)}
                  className={
                    simulateInvalid
                      ? `inline-flex min-h-11 items-center rounded-lg bg-primary px-3 py-1.5 font-mono text-[11px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 ${primaryFocusOutline} forced-colors:border forced-colors:border-[Highlight] forced-colors:underline`
                      : "inline-flex min-h-11 items-center rounded-lg border border-current/25 bg-current/10 px-3 py-1.5 font-mono text-[11px] text-current hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                  }
                >
                  {simulateInvalid ? "Invalid: on" : "Test invalid"}
                </button>
                <button
                  type="button"
                  aria-pressed={disableControls}
                  onClick={() => setDisableControls((v) => !v)}
                  className={
                    disableControls
                      ? `inline-flex min-h-11 items-center rounded-lg bg-primary px-3 py-1.5 font-mono text-[11px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 ${primaryFocusOutline} forced-colors:border forced-colors:border-[Highlight] forced-colors:underline`
                      : "inline-flex min-h-11 items-center rounded-lg border border-current/25 bg-current/10 px-3 py-1.5 font-mono text-[11px] text-current hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                  }
                >
                  {disableControls ? "Disabled: on" : "Test disabled"}
                </button>
              </div>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-1.5">
              <GlassLabel
                htmlFor="docs-wave3-name"
                tone={tone}
                disabled={disableControls}
              >
                Registry project slug
              </GlassLabel>
              <GlassInput
                id="docs-wave3-name"
                tone={tone}
                size="default"
                value={name}
                disabled={disableControls}
                aria-invalid={isInvalid ? true : undefined}
                aria-describedby={isInvalid ? inputErrorId : undefined}
                placeholder="Enter a project name..."
                onChange={(event) => setName(event.target.value)}
              />
              {isInvalid ? (
                <p
                  id={inputErrorId}
                  role="alert"
                  className={`font-sans text-[12px] font-medium ${ERROR_TONE_CLASSES[tone]}`}
                >
                  Provide a non-empty slug (invalid state preview active).
                </p>
              ) : (
                <p className={`font-mono text-[11px] ${MUTED_TONE_CLASSES[tone]}`}>
                  Live value: {name}
                </p>
              )}
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-1.5">
              <GlassLabel
                htmlFor="docs-wave3-notes"
                tone={tone}
                disabled={disableControls}
              >
                Release notes
              </GlassLabel>
              <GlassTextarea
                id="docs-wave3-notes"
                tone={tone}
                rows={3}
                value={notes}
                disabled={disableControls}
                aria-invalid={simulateInvalid ? true : undefined}
                placeholder="Write a short summary..."
                onChange={(event) => setNotes(event.target.value)}
              />
            </div>
          </div>

          {/* Right panel: GlassSwitch + GlassSheet (non-glass scrim panel, zero nesting) */}
          <div
            className={`flex min-w-0 flex-col justify-between gap-5 rounded-2xl border p-4 backdrop-blur-sm sm:p-5 ${PANEL_TONE_CLASSES[tone]}`}
          >
            <div className="grid min-w-0 grid-cols-1 gap-3">
              <h3 className="font-sans text-[16px] font-semibold">
                GlassSwitch
              </h3>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-current/15 bg-current/5 px-3.5 py-2.5">
                <div className="min-w-0">
                  <GlassLabel
                    htmlFor="docs-wave3-switch"
                    tone={tone}
                    disabled={disableControls}
                  >
                    Live WebGL refraction
                  </GlassLabel>
                  <p className={`mt-0.5 font-mono text-[11px] ${MUTED_TONE_CLASSES[tone]}`}>
                    State: {refractionEnabled ? "checked (on)" : "unchecked (off)"}
                  </p>
                </div>
                <GlassSwitch
                  id="docs-wave3-switch"
                  tone={tone}
                  checked={refractionEnabled}
                  disabled={disableControls}
                  onCheckedChange={setRefractionEnabled}
                />
              </div>
              <p className={`font-sans text-[12px] leading-relaxed ${MUTED_TONE_CLASSES[tone]}`}>
                Native <code className="font-mono text-[11px]">role=&quot;switch&quot;</code> button
                with 44×44px touch target, Space/Enter keyboard toggle, and forced-colors state
                tokens.
              </p>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-3 border-t border-current/15 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-sans text-[16px] font-semibold">
                  GlassSheet
                </h3>
                <span className={`font-mono text-[11px] ${MUTED_TONE_CLASSES[tone]}`}>
                  side=&quot;{sheetSide}&quot;
                </span>
              </div>

              <div className="flex flex-wrap gap-2" role="group" aria-label="GlassSheet slide side">
                {(["right", "left", "top", "bottom"] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    aria-pressed={sheetSide === side}
                    onClick={() => setSheetSide(side)}
                    className={
                      sheetSide === side
                        ? `inline-flex min-h-11 items-center rounded-lg bg-primary px-3 py-1.5 font-mono text-[12px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 ${primaryFocusOutline} forced-colors:border forced-colors:border-[Highlight] forced-colors:underline`
                        : "inline-flex min-h-11 items-center rounded-lg border border-current/25 bg-current/10 px-3 py-1.5 font-mono text-[12px] text-current hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                    }
                  >
                    {side}
                  </button>
                ))}
              </div>

              <GlassSheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <GlassSheetTrigger asChild>
                  <button
                    type="button"
                    className={`inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-sans text-[14px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 ${primaryFocusOutline} forced-colors:border forced-colors:border-[ButtonText]`}
                  >
                    <PanelRightOpen className="size-4" aria-hidden="true" />
                    <span>Open GlassSheet ({sheetSide})</span>
                  </button>
                </GlassSheetTrigger>
                <GlassSheetContent side={sheetSide} tone={tone} size="default" container={portalContainer}>
                  <GlassSheetHeader>
                    <GlassSheetTitle>Refractive GlassSheet</GlassSheetTitle>
                    <GlassSheetDescription>
                      Anchored to the {sheetSide} edge with 0 WebGL contexts while closed, focus
                      trapping, Escape handling, safe-area padding, and a 44×44px close button.
                    </GlassSheetDescription>
                  </GlassSheetHeader>
                  <div className="grid min-w-0 grid-cols-1 gap-2 rounded-xl border border-current/15 bg-current/10 p-3.5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] opacity-80">
                      Install command
                    </p>
                    <code className="break-all font-mono text-[12px] leading-relaxed">
                      npx shadcn@latest add {SITE_URL}/r/glass-sheet.json
                    </code>
                  </div>
                  <p className="font-sans text-[13px] leading-relaxed opacity-90">
                    Current form preview: <strong className="font-semibold">{name || "(empty)"}</strong>{" "}
                    · Refraction{" "}
                    <strong className="font-semibold">
                      {refractionEnabled ? "enabled" : "disabled"}
                    </strong>
                    .
                  </p>
                  <GlassSheetFooter>
                    <GlassSheetClose asChild>
                      <button
                        type="button"
                        className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-current/25 bg-current/10 px-4 py-2 font-sans text-[13px] font-semibold text-current transition-colors hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                      >
                        Close sheet
                      </button>
                    </GlassSheetClose>
                  </GlassSheetFooter>
                </GlassSheetContent>
              </GlassSheet>
            </div>
          </div>
        </div>
      </div>

      {/* Wave 3 one-click install commands (direct URL + @twelveux namespace, >=44px Copy targets) */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-3">
        {WAVE3_ITEMS.map((item) => (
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
