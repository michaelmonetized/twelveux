"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";

import { CopyCommand } from "@/components/copy-command";
import { RegistryShowcase } from "@/components/registry-showcase";
import { WaitlistSection } from "@/components/waitlist-section";
import { REGISTRY_INDEX_URL, REPO_URL, SITE_URL } from "@/lib/registry-meta";
import { Button } from "@/registry/new-york/ui/button";
import {
  GLASS_DEFAULTS,
  GLASS_TEXT_DEFAULTS,
  type GlassSettings,
} from "@/registry/twelveux/glass/defaults";
import { Glass } from "@/registry/twelveux/glass/glass";
import { GlassText } from "@/registry/twelveux/glass/glass-text";

const GLASS_INSTALL_CMD = `npx shadcn@latest add ${SITE_URL}/r/glass.json`;

function formatGlassJsx(
  componentName: "Glass" | "GlassText",
  settings: GlassSettings,
  defaults: GlassSettings,
  className: string,
  children?: string,
) {
  const entries = (Object.keys(settings) as Array<keyof GlassSettings>)
    .filter((key) => settings[key] !== defaults[key])
    .map((key) => `  ${key}={${settings[key]}}`);

  const propsBlock = [`  className="${className}"`, ...entries].join("\n");
  if (children) {
    return `<${componentName}\n${propsBlock}\n>\n  ${children}\n</${componentName}>`;
  }
  return `<${componentName}\n${propsBlock}\n/>`;
}

export function Playground({ waitlistEnabled }: { waitlistEnabled: boolean }) {
  const [settings, setSettings] = React.useState<GlassSettings>({
    ...GLASS_DEFAULTS,
  });

  return (
    <div id="top" className="overflow-x-hidden text-[#f7f1e8] pb-[env(safe-area-inset-bottom)]">
      <img
        data-glass-scene
        src="/scene.jpg"
        alt=""
        className="pointer-events-none fixed inset-0 z-0 h-svh w-full object-cover"
      />

      <header className="relative z-20 bg-background">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 pt-5 md:flex-row md:items-center md:justify-between md:px-6 md:pt-7">
          <div className="flex items-baseline gap-3">
            <Link
              href="/"
              className="font-sans text-[14px] font-semibold tracking-[0.16em] text-white"
            >
              TWELVEUX
            </Link>
            <span className="font-mono text-[11px] text-white/60">
              free shadcn/ui registry
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <nav aria-label="Primary" className="flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-[13px]">
              <a href="#registry" className="text-muted-foreground hover:text-foreground">
                Registry
              </a>
              <Link href="/docs" className="text-muted-foreground hover:text-foreground">
                Docs
              </Link>
              <Link href="/og" className="text-muted-foreground hover:text-foreground">
                OG
              </Link>
              <Link href="/kit" className="text-muted-foreground hover:text-foreground">
                Glass Kit
              </Link>
              <a href="#waitlist" className="text-primary hover:underline underline-offset-4">
                Notify
              </a>
            </nav>

            <CopyCommand
              command={GLASS_INSTALL_CMD}
              compact
              label="Copy Glass shadcn add command"
              className="w-full sm:w-auto sm:max-w-[420px]"
            />
          </div>
        </div>
      </header>

      <main id="main-content">
        <div className="relative z-10 bg-background">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-5 md:gap-8 md:px-6 md:py-7">
            <div className="flex min-h-[calc(100svh-5.5rem)] flex-col gap-4 md:min-h-0 md:contents">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="font-sans text-[32px] font-medium leading-tight tracking-tight text-white md:text-[42px]">
                    Glass &amp; the twelveux registry
                  </h1>
                  <p className="mt-1 max-w-2xl font-sans text-[14px] leading-relaxed text-white/75">
                    Real pen.dev WebGL liquid glass, Max typeface, Catppuccin phi theme, and OG chrome — installable with{" "}
                    <code className="font-mono text-[12px] text-white/95">shadcn add</code>.
                  </p>
                </div>
                <a
                  href="#registry"
                  className="inline-flex w-fit items-center rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 font-sans text-[12px] font-medium text-white hover:bg-white/15"
                >
                  Browse all 4 items ↓
                </a>
              </div>

              <Scene settings={settings} />
            </div>

            <Controls
              idPrefix="circle"
              settings={settings}
              onChange={setSettings}
              jsxSnippet={formatGlassJsx(
                "Glass",
                settings,
                GLASS_DEFAULTS,
                "size-80 rounded-full",
              )}
            />

            <ComponentsOnPhoto />

            <RegistryShowcase />
          </div>
        </div>

        <TextFillChapter />

        <div className="relative z-10 bg-background">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 pt-10 pb-6 md:px-6 md:pt-14 md:pb-8">
            <WaitlistSection waitlistEnabled={waitlistEnabled} />
          </div>
        </div>
      </main>

      <footer className="relative z-10 bg-background">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-white/10 px-4 py-6 font-sans text-[12px] leading-relaxed text-muted-foreground md:px-6">
          <p>twelveux — hosted shadcn/ui registry (Glass, Max, Theme, OG)</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/docs" className="hover:text-foreground">
              Docs
            </Link>
            <a
              href={REGISTRY_INDEX_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              registry.json
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Scene({ settings }: { settings: GlassSettings }) {
  return (
    <section
      id="scene"
      aria-label="Interactive Glass WebGL showcase"
      data-glass-capture
      className="relative isolate min-h-[420px] flex-1 overflow-hidden rounded-[24px] bg-[#14081c] md:min-h-[680px] md:flex-none md:rounded-[32px]"
    >
      <div className="pointer-events-none absolute -left-16 -top-10 size-[280px] rounded-full bg-[#ff3d8b]/80 md:size-[420px]" />
      <div className="pointer-events-none absolute -right-10 -top-8 size-[300px] rounded-full bg-[#ffb020]/75 md:size-[460px]" />
      <div className="pointer-events-none absolute bottom-[-80px] left-[28%] size-[340px] rounded-full bg-[#2ad4c9]/75 md:size-[520px]" />
      <div className="pointer-events-none absolute -bottom-10 -left-8 size-[220px] rounded-full bg-[#c8f542]/70 md:size-[340px]" />
      <div className="pointer-events-none absolute -bottom-8 -right-8 size-[240px] rounded-full bg-[#7c3aed]/70 md:size-[380px]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, rgba(255,255,255,0.16) 0 2px, transparent 2px 48px)",
        }}
      />

      <p className="absolute left-4 top-4 font-sans text-[11px] tracking-[0.14em] text-white/85 md:left-10 md:top-10 md:text-[13px]">
        pen.dev · glass.glsl
      </p>
      <p className="hidden font-sans text-[120px] font-light leading-none text-white/70 md:absolute md:left-10 md:top-20 md:block">
        26
      </p>
      <p className="hidden font-sans text-[72px] font-semibold text-[#fff7cc] md:absolute md:right-16 md:top-24 md:block">
        vectors
      </p>
      <p className="hidden font-sans text-[60px] text-[#fff4e0] md:absolute md:bottom-16 md:left-10 md:block">
        shaders
      </p>
      <p className="hidden font-sans text-[60px] font-semibold text-[#081018] md:absolute md:bottom-20 md:right-16 md:block">
        bitmaps
      </p>
      <p className="absolute left-4 top-[42%] font-sans text-[20vw] font-semibold leading-none tracking-[-0.04em] text-[#f7f1e8] md:left-10 md:text-[180px]">
        GLASS
      </p>
      <p className="hidden font-sans text-[48px] text-[#0b1020] md:absolute md:left-12 md:top-[68%] md:block">
        sits on type
      </p>

      <Glass
        className="absolute left-1/2 top-[28%] size-[min(52vw,220px)] -translate-x-1/2 rounded-full shadow-[0_18px_48px_-6px_#00000055] md:left-[72px] md:top-[230px] md:size-[320px] md:translate-x-0"
        {...settings}
      />

      <Glass
        className="absolute inset-x-3 bottom-3 h-auto w-auto rounded-[28px] p-4 shadow-[0_22px_56px_-8px_#00000055] md:inset-auto md:right-[72px] md:top-[220px] md:h-[360px] md:w-[420px] md:rounded-[36px] md:p-8"
        blur={2.2}
        edgeWidth={80}
        ior={1.85}
        split={0.08}
      >
        <div className="flex flex-col gap-2 rounded-[20px] bg-black/35 p-3 text-white backdrop-blur-[2px] md:h-full md:justify-between md:gap-0 md:p-5">
          <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-white/85 md:text-[12px]">
            NEW MATERIAL
          </p>
          <div>
            <h2 className="font-sans text-[22px] font-medium leading-tight text-white md:text-[34px]">
              It sits on everything.
            </h2>
            <p className="mt-1.5 max-w-[32ch] font-sans text-[13px] leading-relaxed text-white/85 md:mt-3 md:text-[15px]">
              Official glass.glsl wrapper with the exact circle defaults. Move your pointer to shift the specular light.
            </p>
          </div>
          <a
            href="#registry"
            className="mt-1 inline-flex w-fit rounded-full bg-white px-3.5 py-1.5 font-sans text-[12px] font-semibold text-[#0b1020] transition-opacity hover:opacity-90 md:mt-0 md:px-4 md:py-2 md:text-[13px]"
          >
            Install via shadcn
          </a>
        </div>
      </Glass>
    </section>
  );
}

function CopyJsxButton({
  snippet,
  label = "Copy JSX snippet",
}: {
  snippet: string;
  label?: string;
}) {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
    } catch {
      const input = document.createElement("textarea");
      input.value = snippet;
      input.setAttribute("readonly", "");
      input.style.position = "absolute";
      input.style.left = "-9999px";
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand("copy");
        setCopied(true);
      } finally {
        document.body.removeChild(input);
      }
    }
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <>
      <button
        type="button"
        aria-label={label}
        onClick={() => void handleCopy()}
        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1 font-sans text-[12px] font-medium text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {copied ? (
          <>
            <Check className="size-3.5 text-[#a6e3a1]" aria-hidden="true" />
            <span>Copied JSX</span>
          </>
        ) : (
          <>
            <Copy className="size-3.5" aria-hidden="true" />
            <span>Copy JSX</span>
          </>
        )}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "Copied JSX to clipboard" : ""}
      </span>
    </>
  );
}

function Controls({
  idPrefix,
  settings,
  onChange,
  title = "CIRCLE PROPS",
  resetLabel = "Reset to circle",
  resetValue = GLASS_DEFAULTS,
  hideHeader = false,
  jsxSnippet,
}: {
  idPrefix: string;
  settings: GlassSettings;
  onChange: (next: GlassSettings) => void;
  title?: string;
  resetLabel?: string;
  resetValue?: GlassSettings;
  hideHeader?: boolean;
  jsxSnippet?: string;
}) {
  const fields: Array<{
    key: keyof GlassSettings;
    min: number;
    max: number;
    step: number;
  }> = [
    { key: "ior", min: 1, max: 2, step: 0.01 },
    { key: "chromatic", min: 0, max: 0.2, step: 0.005 },
    { key: "edgeWidth", min: 1, max: 200, step: 1 },
    { key: "specPower", min: 1, max: 128, step: 0.1 },
    { key: "specIntensity", min: 0, max: 2, step: 0.01 },
    { key: "fresnelIntensity", min: 0, max: 2, step: 0.01 },
    { key: "blur", min: 0, max: 5, step: 0.05 },
    { key: "split", min: 0, max: 1, step: 0.01 },
    { key: "splitAngle", min: 0, max: 360, step: 1 },
    { key: "falloff", min: 0, max: 300, step: 1 },
  ];

  return (
    <fieldset
      className={
        hideHeader
          ? "grid gap-4 border-0 p-0"
          : "grid gap-4 rounded-[24px] border border-white/10 bg-white/5 p-5 md:p-6"
      }
    >
      <legend className="sr-only">{title}</legend>
      {hideHeader ? null : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-mono text-[12px] tracking-[0.14em] text-white/80">
            {title}
          </h2>
          <div className="flex items-center gap-4">
            {jsxSnippet ? (
              <CopyJsxButton snippet={jsxSnippet} label="Copy Glass JSX snippet" />
            ) : null}
            <button
              type="button"
              className="font-sans text-[12px] text-white/70 underline-offset-4 hover:text-white hover:underline"
              onClick={() => onChange({ ...resetValue })}
            >
              {resetLabel}
            </button>
          </div>
        </div>
      )}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {fields.map((field) => {
          const inputId = `${idPrefix}-${field.key}`;
          return (
            <label key={field.key} htmlFor={inputId} className="flex flex-col gap-1.5">
              <span className="flex items-center justify-between font-mono text-[11px] text-white/75">
                {field.key}
                <span className="text-white">{settings[field.key]}</span>
              </span>
              <input
                id={inputId}
                type="range"
                min={field.min}
                max={field.max}
                step={field.step}
                value={settings[field.key]}
                className="h-9 w-full accent-white"
                onChange={(event) =>
                  onChange({
                    ...settings,
                    [field.key]: Number(event.target.value),
                  })
                }
              />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function ComponentsOnPhoto() {
  return (
    <section
      aria-label="Glass navbar and buttons over photography"
      data-glass-capture
      data-glass-over-scene
      className="relative isolate overflow-hidden rounded-[24px] md:rounded-[32px]"
    >
      <img
        data-glass-scene
        src="/scene.jpg"
        alt=""
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-0 bg-black/35" />
      <div className="relative flex min-h-[280px] flex-col justify-between gap-10 p-4 md:min-h-[400px] md:gap-16 md:p-8">
        <Glass
          className="mx-auto flex h-12 w-full max-w-[720px] items-center justify-between rounded-full px-2 shadow-[0_16px_40px_-8px_#00000066] md:h-14"
          edgeWidth={22}
          blur={1.6}
          ior={1.55}
          chromatic={0.06}
          split={0.1}
          falloff={48}
        >
          <div className="flex h-full w-full items-center justify-between rounded-full bg-black/30 px-2 text-white sm:px-3">
            <span className="px-2 font-sans text-[14px] font-medium sm:text-[15px]">
              twelveux
            </span>
            <div className="hidden items-center gap-1 sm:flex">
              <a
                href="#top"
                className="rounded-full px-3 py-1.5 font-sans text-[13px] font-medium text-white/90 hover:text-white"
              >
                Home
              </a>
              <a
                href="#scene"
                className="rounded-full px-3 py-1.5 font-sans text-[13px] font-medium text-white/90 hover:text-white"
              >
                Material
              </a>
              <Link
                href="/docs"
                className="rounded-full px-3 py-1.5 font-sans text-[13px] font-medium text-white/90 hover:text-white"
              >
                Docs
              </Link>
              <a
                href="#waitlist"
                className="rounded-full px-3 py-1.5 font-sans text-[13px] font-medium text-white/90 hover:text-white"
              >
                Notify
              </a>
            </div>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="rounded-full bg-white/15 px-3 font-sans text-[12px] font-semibold text-white hover:bg-white/25 hover:text-white"
            >
              <Link href="/docs">
                <span className="sm:hidden">Docs</span>
                <span className="hidden sm:inline">Get started</span>
              </Link>
            </Button>
          </div>
        </Glass>

        <div className="flex flex-wrap items-end justify-between gap-6">
          <p className="max-w-sm rounded-xl bg-black/35 px-3.5 py-2 font-sans text-[13px] leading-relaxed text-white/95 backdrop-blur-sm">
            Same wrapper on a shadcn button and a navbar. Shape comes from the
            radius.
          </p>
          <div className="flex flex-wrap gap-3">
            <Glass
              className="rounded-xl"
              edgeWidth={12}
              blur={0.8}
              ior={1.8}
              split={0.12}
              falloff={28}
            >
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="h-12 border-0 bg-black/30 px-7 font-sans text-[14px] font-semibold text-white shadow-none hover:bg-black/45 hover:text-white"
              >
                <Link href="/docs">Get started</Link>
              </Button>
            </Glass>
            <Glass
              className="rounded-xl"
              edgeWidth={12}
              blur={0.8}
              ior={1.8}
              split={0.12}
              falloff={28}
            >
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="h-12 border-0 bg-black/30 px-7 font-sans text-[14px] font-semibold text-white shadow-none hover:bg-black/45 hover:text-white"
              >
                <a href="#registry">View registry</a>
              </Button>
            </Glass>
          </div>
        </div>
      </div>
    </section>
  );
}

function TextFillChapter() {
  const [settings, setSettings] = React.useState<GlassSettings>({
    ...GLASS_TEXT_DEFAULTS,
  });
  const snippet = formatGlassJsx(
    "GlassText",
    settings,
    GLASS_TEXT_DEFAULTS,
    "text-center font-sans text-[18vw] font-black leading-none tracking-[-0.06em]",
    "GLASS",
  );

  return (
    <section
      aria-label="Scrollable GlassText demonstration"
      data-glass-over-scene
      className="relative z-10"
    >
      <div className="sticky top-3 z-20 mx-auto w-[min(720px,calc(100%-1.5rem))] md:top-4">
        <Glass
          className="flex h-12 items-center justify-between rounded-full px-2 shadow-[0_16px_40px_-8px_#00000066] md:h-14"
          edgeWidth={22}
          blur={1.6}
          ior={1.55}
          chromatic={0.06}
          split={0.1}
          falloff={48}
        >
          <div className="flex h-full w-full items-center justify-between rounded-full bg-black/35 px-4 text-white">
            <span className="font-sans text-[14px] font-medium md:text-[15px]">
              twelveux
            </span>
            <span className="font-mono text-[10px] tracking-[0.16em] text-white/90 md:text-[11px]">
              SCROLL THE TYPE
            </span>
          </div>
        </Glass>
      </div>

      <div className="h-[18vh] md:h-[30vh]" />
      <GlassText
        className="mx-auto w-full px-3 text-center font-sans text-[22vw] font-black leading-none tracking-[-0.06em] md:px-4 md:text-[24vw]"
        {...settings}
      >
        GLASS
      </GlassText>
      <div className="h-[20vh] md:h-[38vh]" />
      <GlassText
        className="mx-auto w-full px-3 text-center font-sans text-[16vw] font-black leading-none tracking-[-0.05em] md:px-4"
        {...settings}
      >
        SITS ON
      </GlassText>
      <div className="h-[20vh] md:h-[34vh]" />
      <GlassText
        className="mx-auto w-full px-3 text-center font-sans text-[13vw] font-black leading-none tracking-[-0.05em] md:px-4 md:text-[14vw]"
        {...settings}
      >
        EVERYTHING
      </GlassText>
      <div className="h-[14vh] md:h-[26vh]" />

      <div className="relative z-30 mx-auto mb-6 w-[min(920px,calc(100%-1.5rem))] md:sticky md:bottom-4">
        <div className="grid max-h-[70svh] gap-4 overflow-y-auto rounded-2xl border border-border bg-card/95 p-4 text-card-foreground shadow-lg backdrop-blur-md md:max-h-none md:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-mono text-[12px] tracking-[0.14em] text-muted-foreground">
              GLASS TEXT PROPS
            </h2>
            <button
              type="button"
              className="font-sans text-[12px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              onClick={() => setSettings({ ...GLASS_TEXT_DEFAULTS })}
            >
              Reset
            </button>
          </div>
          <Controls
            idPrefix="text"
            settings={settings}
            onChange={setSettings}
            title="GLASS TEXT PROPS"
            resetValue={GLASS_TEXT_DEFAULTS}
            hideHeader
          />
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                Generated JSX
              </span>
              <CopyJsxButton snippet={snippet} label="Copy GlassText JSX snippet" />
            </div>
            <pre className="overflow-x-auto rounded-xl border border-border bg-background p-3 font-mono text-[12px] leading-relaxed text-foreground">
              <code>{snippet}</code>
            </pre>
          </div>
        </div>
      </div>
      <div className="h-[8vh]" />
    </section>
  );
}
