"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRight, Moon, Sun } from "lucide-react"

import { CopyCommand } from "@/components/copy-command"
import { MAX_WEIGHTS, REGISTRY_ITEMS } from "@/lib/registry-meta"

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

  const glassItem = REGISTRY_ITEMS.find((item) => item.name === "glass")!
  const maxItem = REGISTRY_ITEMS.find((item) => item.name === "max")!
  const themeItem = REGISTRY_ITEMS.find((item) => item.name === "theme")!
  const ogItem = REGISTRY_ITEMS.find((item) => item.name === "og")!

  const tokens = themeMode === "light" ? LATTE_TOKENS : MOCHA_TOKENS

  return (
    <section
      id="registry"
      aria-labelledby="registry-heading"
      className="grid gap-6 rounded-[28px] border border-white/10 bg-card/85 p-6 text-card-foreground md:p-8"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
            Hosted shadcn/ui registry · 4 free items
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
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 font-sans text-[13px] font-medium text-foreground transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span>Full docs &amp; props</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* 1. Glass */}
        <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-background/80 p-5">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-sans text-[20px] font-semibold text-foreground">
                    {glassItem.title}
                  </h3>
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
                <div className="rounded-2xl border border-white/30 bg-white/15 px-4 py-3 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_10px_28px_rgba(0,0,0,0.4)] backdrop-blur-md">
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
                    className="rounded-full border border-white/25 bg-black/40 px-3 py-1.5 font-sans text-[12px] font-medium text-white hover:bg-black/55"
                  >
                    Tune hero lens ↑
                  </a>
                  <Link
                    href="/kit"
                    className="rounded-full border border-white/25 bg-black/40 px-3 py-1.5 font-sans text-[12px] font-medium text-white hover:bg-black/55"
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
                  <h3 className="font-sans text-[20px] font-semibold text-foreground">
                    {maxItem.title}
                  </h3>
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
                          ? "rounded-md bg-primary px-2 py-1 font-mono text-[11px] font-semibold text-primary-foreground"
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
                      ? "rounded-md bg-accent px-2.5 py-1 font-sans text-[11px] font-semibold italic text-accent-foreground"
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
                  <h3 className="font-sans text-[20px] font-semibold text-foreground">
                    {themeItem.title}
                  </h3>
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
                      ? "inline-flex items-center gap-1 rounded-md bg-primary px-2 py-1 font-sans text-[11px] font-medium text-primary-foreground"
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
                      ? "inline-flex items-center gap-1 rounded-md bg-primary px-2 py-1 font-sans text-[11px] font-medium text-primary-foreground"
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
                  <h3 className="font-sans text-[20px] font-semibold text-foreground">
                    {ogItem.title}
                  </h3>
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
                  className="h-8 rounded-md border border-[#b8b8b8] bg-gradient-to-b from-white to-[#e6e6e6] px-3 font-sans text-[12px] font-medium text-[#222] shadow-sm hover:text-[#e2187a]"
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
    </section>
  )
}
