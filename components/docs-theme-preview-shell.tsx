"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"

import { DocsWave3Showcase } from "@/components/docs-wave3-showcase"
import { DocsWave4Showcase } from "@/components/docs-wave4-showcase"
import { DocsWave5Showcase } from "@/components/docs-wave5-showcase"

export type DocsPreviewTheme = "dark" | "light"

const PREVIEW_TOKEN_SWATCHES = {
  dark: [
    { token: "--background", hex: "#1e1e2e", swatchClass: "bg-background" },
    { token: "--card", hex: "#181825", swatchClass: "bg-card" },
    { token: "--foreground", hex: "#cdd6f4", swatchClass: "bg-foreground" },
    { token: "--primary", hex: "#89b4fa", swatchClass: "bg-primary" },
    { token: "--accent", hex: "#94e2d5", swatchClass: "bg-accent" },
  ],
  light: [
    { token: "--background", hex: "#eff1f5", swatchClass: "bg-background" },
    { token: "--card", hex: "#e6e9ef", swatchClass: "bg-card" },
    { token: "--foreground", hex: "#4c4f69", swatchClass: "bg-foreground" },
    { token: "--primary", hex: "#1a56db", swatchClass: "bg-primary" },
    { token: "--accent", hex: "#0b6e8a", swatchClass: "bg-accent" },
  ],
} as const

export function DocsThemePreviewShell() {
  const [theme, setTheme] = React.useState<DocsPreviewTheme>("dark")
  const [announcement, setAnnouncement] = React.useState("")
  const [portalContainer, setPortalContainer] =
    React.useState<HTMLDivElement | null>(null)

  const handleSelectTheme = React.useCallback((next: DocsPreviewTheme) => {
    setTheme(next)
    setAnnouncement(
      next === "light"
        ? "Switched docs preview surface to Catppuccin Latte light theme."
        : "Switched docs preview surface to Catppuccin Mocha dark theme."
    )
  }, [])

  const swatches = PREVIEW_TOKEN_SWATCHES[theme]

  return (
    <div
      id="live-demo"
      ref={setPortalContainer}
      data-docs-preview-theme={theme}
      className={
        theme === "light"
          ? "docs-theme-light grid min-w-0 max-w-full grid-cols-1 gap-6 rounded-[28px] border border-border bg-background p-4 text-foreground transition-colors duration-150 motion-reduce:transition-none sm:p-6"
          : "docs-theme-dark grid min-w-0 max-w-full grid-cols-1 gap-6 rounded-[28px] border border-border bg-background p-4 text-foreground transition-colors duration-150 motion-reduce:transition-none sm:p-6"
      }
    >
      {/* Interactive Catppuccin Mocha (Dark) / Latte (Light) Theme Preview Toolbar */}
      <section
        id="theme-preview"
        aria-labelledby="theme-preview-heading"
        className="grid min-w-0 max-w-full grid-cols-1 gap-4 rounded-[22px] border border-border bg-card p-5 text-card-foreground"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 space-y-1">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
              Interactive Dark / Light Theme Preview
            </p>
            <h2
              id="theme-preview-heading"
              className="font-sans text-[22px] font-medium leading-tight text-foreground"
            >
              {theme === "light"
                ? "Catppuccin Latte (Light) surface preview"
                : "Catppuccin Mocha (Dark) surface preview"}
            </h2>
            <p className="max-w-2xl font-sans text-[13px] leading-relaxed text-muted-foreground">
              Scopes the real Catppuccin semantic tokens from{" "}
              <code className="font-mono text-[12px] text-foreground">theme.css</code> across all
              interactive Wave 5, Wave 4, and Wave 3 demos below — including portaled dialogs,
              sheets, popovers, selects, and tooltips — with zero hydration mismatch or layout
              shift.
            </p>
          </div>

          <div
            role="group"
            aria-label="Docs surface theme preview"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              aria-pressed={theme === "dark"}
              onClick={() => handleSelectTheme("dark")}
              className={
                theme === "dark"
                  ? "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-2 font-sans text-[13px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:underline"
                  : "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-input bg-background px-4 py-2 font-sans text-[13px] font-medium text-foreground hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              }
            >
              <Moon className="size-4" aria-hidden="true" />
              <span>Mocha (Dark)</span>
            </button>
            <button
              type="button"
              aria-pressed={theme === "light"}
              onClick={() => handleSelectTheme("light")}
              className={
                theme === "light"
                  ? "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-2 font-sans text-[13px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:underline"
                  : "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-input bg-background px-4 py-2 font-sans text-[13px] font-medium text-foreground hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              }
            >
              <Sun className="size-4" aria-hidden="true" />
              <span>Latte (Light)</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-3.5">
          {swatches.map((entry) => (
            <div
              key={entry.token}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-2.5 py-1.5 font-mono text-[11px]"
            >
              <span
                aria-hidden="true"
                className={`size-3.5 shrink-0 rounded-sm border border-input ${entry.swatchClass}`}
              />
              <span className="font-medium text-foreground">{entry.token}</span>
              <span className="text-muted-foreground">{entry.hex}</span>
            </div>
          ))}
        </div>

        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        >
          {announcement}
        </p>
      </section>

      <DocsWave5Showcase
        previewTheme={theme}
        onRequestPreviewTheme={handleSelectTheme}
        portalContainer={portalContainer}
      />

      <DocsWave4Showcase
        previewTheme={theme}
        portalContainer={portalContainer}
      />

      <DocsWave3Showcase
        previewTheme={theme}
        portalContainer={portalContainer}
      />
    </div>
  )
}
