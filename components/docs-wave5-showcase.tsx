"use client"

import * as React from "react"
import { Command, Keyboard } from "lucide-react"

import { CopyCommand } from "@/components/copy-command"
import { REGISTRY_ITEMS } from "@/lib/registry-meta"
import {
  DEFAULT_GLASS_COMMANDS,
  GlassCommandPalette,
  type GlassCommandItem,
} from "@/registry/twelveux/blocks/glass-command-palette"
import {
  GlassSettingsShell,
  type GlassSettingsTone,
  type GlassSettingsValues,
} from "@/registry/twelveux/blocks/glass-settings-shell"

const PANEL_TONE_CLASSES: Record<GlassSettingsTone, string> = {
  dark: "border-white/20 bg-black/68 text-white",
  light: "border-slate-900/20 bg-white/92 text-slate-900",
  surface: "border-border bg-card/96 text-card-foreground",
}

const MUTED_TONE_CLASSES: Record<GlassSettingsTone, string> = {
  dark: "text-white/80",
  light: "text-slate-700",
  surface: "text-muted-foreground",
}

const WAVE5_ITEMS = REGISTRY_ITEMS.filter(
  (item) =>
    item.name === "glass-command-palette" ||
    item.name === "glass-settings-shell"
)

export type DocsWave5ShowcaseProps = {
  previewTheme?: "dark" | "light"
  onRequestPreviewTheme?: (next: "dark" | "light") => void
  portalContainer?: HTMLElement | null
}

export function DocsWave5Showcase({
  previewTheme = "dark",
  onRequestPreviewTheme,
  portalContainer,
}: DocsWave5ShowcaseProps = {}) {
  const [tone, setTone] = React.useState<GlassSettingsTone>("surface")
  const [hotkeyEnabled, setHotkeyEnabled] = React.useState(false)
  const [lastCommand, setLastCommand] = React.useState<string | null>(null)
  const [lastSavedSettings, setLastSavedSettings] =
    React.useState<GlassSettingsValues | null>(null)

  const handleCommandSelect = React.useCallback(
    (command: GlassCommandItem) => {
      setLastCommand(`${command.label} (${command.group})`)
      if (command.id === "preset-mocha") {
        onRequestPreviewTheme?.("dark")
      } else if (command.id === "preset-latte") {
        onRequestPreviewTheme?.("light")
      } else if (command.id === "action-reset-demo") {
        setTone("surface")
        setLastSavedSettings(null)
      }
    },
    [onRequestPreviewTheme]
  )

  const primaryFocusOutline =
    tone === "light"
      ? "focus-visible:outline-slate-900"
      : "focus-visible:outline-ring"

  return (
    <section
      id="wave5-demo"
      aria-labelledby="wave5-demo-heading"
      className="grid min-w-0 max-w-full grid-cols-1 gap-6 rounded-[24px] border border-border bg-card p-5 text-card-foreground md:p-7"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
            Wave 5 Composed Starter Blocks · Zero New Dependencies
          </p>
          <h2
            id="wave5-demo-heading"
            className="mt-1 font-sans text-[24px] font-medium leading-tight text-foreground"
          >
            Try GlassCommandPalette &amp; GlassSettingsShell live
          </h2>
          <p className="mt-1 max-w-2xl font-sans text-[14px] leading-relaxed text-muted-foreground">
            Copy-paste application blocks composed strictly from free twelveux primitives with zero
            nested WebGL contexts and pure client-side state. Active preview:{" "}
            <span className="font-mono text-[12px] font-semibold text-foreground">
              {previewTheme === "light" ? "Catppuccin Latte" : "Catppuccin Mocha"}
            </span>
            .
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Wave 5 surface tone"
        >
          {(["surface", "dark", "light"] as const).map((nextTone) => (
            <button
              key={nextTone}
              type="button"
              aria-pressed={tone === nextTone}
              onClick={() => setTone(nextTone)}
              className={
                tone === nextTone
                  ? "inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-primary px-3.5 py-2 font-mono text-[12px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:underline"
                  : "inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-input bg-background px-3.5 py-2 font-mono text-[12px] font-medium text-foreground hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              }
            >
              {nextTone}
            </button>
          ))}
        </div>
      </div>

      {/* Live photo scene container: strictly 3 WebGL contexts closed (GlassSettingsShell: TabsList + Card + Save GlassButton; Palette uses custom button trigger = 0 closed) */}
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

        <div className="relative grid min-w-0 max-w-full grid-cols-1 gap-5 p-4 md:p-6">
          {/* Block 1: GlassCommandPalette */}
          <div
            className={`grid min-w-0 max-w-full grid-cols-1 gap-4 rounded-2xl border p-4 backdrop-blur-sm sm:p-5 ${PANEL_TONE_CLASSES[tone]}`}
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-sans text-[17px] font-semibold">
                    GlassCommandPalette
                  </h3>
                  <span className="rounded-full border border-current/30 bg-current/10 px-2.5 py-0.5 font-mono text-[11px] font-medium">
                    registry:block
                  </span>
                </div>
                <p
                  className={`max-w-2xl font-sans text-[13px] leading-relaxed ${MUTED_TONE_CLASSES[tone]}`}
                >
                  ARIA <code className="font-mono text-[11px]">combobox</code> /{" "}
                  <code className="font-mono text-[11px]">listbox</code> modal composing{" "}
                  <code className="font-mono text-[11px]">GlassDialog</code>,{" "}
                  <code className="font-mono text-[11px]">GlassInput</code>,{" "}
                  <code className="font-mono text-[11px]">GlassBadge</code>, and{" "}
                  <code className="font-mono text-[11px]">GlassButton</code>. Try running{" "}
                  <strong>Preview Catppuccin Latte</strong> or{" "}
                  <strong>Preview Catppuccin Mocha</strong> from the palette.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  aria-pressed={hotkeyEnabled}
                  onClick={() => setHotkeyEnabled((v) => !v)}
                  className={
                    hotkeyEnabled
                      ? `inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 py-2 font-mono text-[12px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 ${primaryFocusOutline} forced-colors:underline`
                      : "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-current/40 bg-current/10 px-4 py-2 font-mono text-[12px] font-medium text-current hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                  }
                >
                  <Keyboard className="size-3.5" aria-hidden="true" />
                  <span>{hotkeyEnabled ? "⌘K hotkey: on" : "Enable ⌘K hotkey"}</span>
                </button>

                <GlassCommandPalette
                  tone={tone}
                  commands={DEFAULT_GLASS_COMMANDS}
                  enableHotkey={hotkeyEnabled}
                  container={portalContainer}
                  onSelect={handleCommandSelect}
                  trigger={
                    <button
                      type="button"
                      className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-5 py-2 font-sans text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none forced-colors:border forced-colors:border-[ButtonText] ${primaryFocusOutline}`}
                    >
                      <Command className="size-4" aria-hidden="true" />
                      <span>Launch Command Palette</span>
                      {hotkeyEnabled ? (
                        <kbd className="rounded-md border border-primary-foreground/35 bg-primary-foreground/15 px-1.5 py-0.5 font-mono text-[11px]">
                          ⌘K
                        </kbd>
                      ) : null}
                    </button>
                  }
                />
              </div>
            </div>

            <div className="rounded-xl border border-current/20 bg-current/5 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed">
              {lastCommand ? (
                <p>
                  Last executed command: <strong>{lastCommand}</strong>
                </p>
              ) : (
                <p className={MUTED_TONE_CLASSES[tone]}>
                  Open the palette to test grouped case-insensitive filtering, ArrowUp/ArrowDown,
                  Home/End, Enter, Escape, and input-safe Cmd/Ctrl+K opt-in toggling.
                </p>
              )}
            </div>
          </div>

          {/* Block 2: GlassSettingsShell */}
          <div className="grid min-w-0 max-w-full grid-cols-1 gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/20 bg-black/68 px-4 py-2.5 text-white backdrop-blur-sm">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-sans text-[16px] font-semibold">
                  GlassSettingsShell
                </h3>
                <span className="rounded-full border border-white/30 bg-white/10 px-2.5 py-0.5 font-mono text-[11px]">
                  registry:block · 7 primitives
                </span>
              </div>
              <span className="font-mono text-[11px] text-white/85">
                {lastSavedSettings
                  ? `Saved: ${lastSavedSettings.displayName} (${lastSavedSettings.timezone})`
                  : "4 sections · pure client state · 0.0px CLS tabs"}
              </span>
            </div>

            <GlassSettingsShell
              tone={tone}
              container={portalContainer}
              onSave={(nextValues) => setLastSavedSettings(nextValues)}
              onReset={() => setLastSavedSettings(null)}
            />
          </div>
        </div>
      </div>

      {/* Wave 5 one-click install commands (direct URL + @twelveux namespace, >=44px Copy targets) */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        {WAVE5_ITEMS.map((item) => (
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
