"use client";

import * as React from "react";

import { Button } from "@/registry/new-york/ui/button";
import {
  GLASS_DEFAULTS,
  GLASS_TEXT_DEFAULTS,
  type GlassSettings,
} from "@/registry/twelveux/glass/defaults";
import { Glass } from "@/registry/twelveux/glass/glass";
import { GlassText } from "@/registry/twelveux/glass/glass-text";

export function Playground() {
  const [settings, setSettings] = React.useState<GlassSettings>({
    ...GLASS_DEFAULTS,
  });

  return (
    <main className="text-[#f7f1e8]">
      <img
        data-glass-scene
        src="/scene.jpg"
        alt=""
        className="pointer-events-none fixed inset-0 z-0 h-svh w-full object-cover"
      />
      <div className="relative z-10 bg-background">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-6 py-8">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-sans text-[13px] tracking-[0.16em] text-white/70">
                TWELVEUX
              </p>
              <h1 className="mt-1 font-sans text-4xl tracking-tight">Glass</h1>
            </div>
            <div className="flex items-center gap-3">
              <a href="/og" className="text-sm text-muted-foreground hover:text-foreground">
                og
              </a>
              <a href="/kit" className="text-sm text-muted-foreground hover:text-foreground">
                glass kit
              </a>
              <code className="rounded-full bg-white/8 px-4 py-2 font-mono text-xs text-white/80">
                npx shadcn add @twelveux/glass
              </code>
            </div>
          </header>

          <Scene settings={settings} />
          <Controls settings={settings} onChange={setSettings} />
          <ComponentsOnPhoto />
        </div>
      </div>
      <TextFillChapter />
    </main>
  );
}

function Scene({ settings }: { settings: GlassSettings }) {
  return (
    <section
      data-glass-capture
      className="relative isolate min-h-[720px] overflow-hidden rounded-[32px] bg-[#14081c]"
    >
      <div className="pointer-events-none absolute -left-16 -top-10 size-[420px] rounded-full bg-[#ff3d8b]/80" />
      <div className="pointer-events-none absolute -right-10 -top-8 size-[460px] rounded-full bg-[#ffb020]/75" />
      <div className="pointer-events-none absolute bottom-[-80px] left-[28%] size-[520px] rounded-full bg-[#2ad4c9]/75" />
      <div className="pointer-events-none absolute -bottom-10 -left-8 size-[340px] rounded-full bg-[#c8f542]/70" />
      <div className="pointer-events-none absolute -bottom-8 -right-8 size-[380px] rounded-full bg-[#7c3aed]/70" />
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, rgba(255,255,255,0.16) 0 2px, transparent 2px 48px)",
        }}
      />

      <p className="absolute left-10 top-10 font-sans text-sm tracking-[0.14em] text-white/85">
        pen.dev · shipped 14 Aug 2026
      </p>
      <p className="absolute left-10 top-20 font-sans text-[120px] font-light leading-none text-white/70">
        26
      </p>
      <p className="absolute right-16 top-24 font-sans text-7xl font-semibold text-[#fff7cc]">
        vectors
      </p>
      <p className="absolute bottom-16 left-10 font-sans text-6xl text-[#fff4e0]">
        shaders
      </p>
      <p className="absolute bottom-20 right-16 font-sans text-6xl font-semibold text-[#081018]">
        bitmaps
      </p>
      <p className="absolute left-10 top-[42%] font-sans text-[180px] font-semibold leading-none tracking-[-0.04em] text-[#f7f1e8]">
        GLASS
      </p>
      <p className="absolute left-12 top-[68%] font-sans text-5xl text-[#0b1020]">
        sits on type
      </p>

      <Glass
        className="absolute left-[72px] top-[250px] size-[320px] rounded-full shadow-[0_18px_48px_-6px_#00000055]"
        {...settings}
      />

      <Glass
        className="absolute right-[72px] top-[240px] h-[360px] w-[420px] rounded-[36px] p-8 shadow-[0_22px_56px_-8px_#00000055]"
        blur={2.2}
        edgeWidth={80}
        ior={1.85}
        split={0.08}
      >
        <div className="flex h-full flex-col justify-between text-[#0b1020]">
          <p className="font-sans text-xs font-semibold tracking-[0.18em] text-white/80">
            NEW MATERIAL
          </p>
          <div>
            <h2 className="font-sans text-4xl leading-tight">
              It sits on everything.
            </h2>
            <p className="mt-3 max-w-[32ch] font-sans text-[15px] leading-relaxed">
              Official glass.glsl. Wrapper. Same defaults as the circle.
            </p>
          </div>
          <span className="inline-flex w-fit rounded-full bg-[#0b1020] px-4 py-2 font-sans text-sm font-semibold text-[#f7f1e8]">
            Move the light
          </span>
        </div>
      </Glass>
    </section>
  );
}

function Controls({
  settings,
  onChange,
  title = "CIRCLE PROPS",
  resetLabel = "Reset to circle",
  hideHeader = false,
}: {
  settings: GlassSettings;
  onChange: (next: GlassSettings) => void;
  title?: string;
  resetLabel?: string;
  hideHeader?: boolean;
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
    <section
      className={
        hideHeader
          ? "grid gap-4 p-0"
          : "grid gap-4 rounded-[24px] border border-white/10 bg-white/5 p-6"
      }
    >
      {hideHeader ? null : (
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-sm tracking-[0.14em] text-white/70">
            {title}
          </h2>
          <button
            type="button"
            className="font-sans text-xs text-white/60 underline-offset-4 hover:text-white hover:underline"
            onClick={() => onChange({ ...GLASS_DEFAULTS })}
          >
            {resetLabel}
          </button>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {fields.map((field) => (
          <label key={field.key} className="flex flex-col gap-2">
            <span className="flex items-center justify-between font-[family-name:var(--font-mono)] text-[11px] text-white/60">
              {field.key}
              <span className="text-white/90">{settings[field.key]}</span>
            </span>
            <input
              type="range"
              min={field.min}
              max={field.max}
              step={field.step}
              value={settings[field.key]}
              onChange={(event) =>
                onChange({
                  ...settings,
                  [field.key]: Number(event.target.value),
                })
              }
            />
          </label>
        ))}
      </div>
    </section>
  );
}

function ComponentsOnPhoto() {
  return (
    <section
      data-glass-capture
      data-glass-over-scene
      className="relative isolate overflow-hidden rounded-[32px]"
    >
      <img
        data-glass-scene
        src="/scene.jpg"
        alt=""
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-0 bg-black/20" />
      <div className="relative flex min-h-[420px] flex-col justify-between gap-16 p-8">
        <Glass
          className="mx-auto flex h-14 w-full max-w-[720px] items-center justify-between rounded-full px-2 shadow-[0_16px_40px_-8px_#00000066]"
          edgeWidth={22}
          blur={1.6}
          ior={1.55}
          chromatic={0.06}
          split={0.1}
          falloff={48}
        >
          <div className="flex h-full w-full items-center justify-between px-2 text-[#0b1020]">
            <span className="px-3 font-sans text-base">twelveux</span>
            <div className="hidden items-center gap-1 sm:flex">
              {["Home", "Material", "Docs", "Ship"].map((item) => (
                <span
                  key={item}
                  className="rounded-full px-3 py-1.5 font-sans text-sm font-medium"
                >
                  {item}
                </span>
              ))}
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full bg-transparent text-[#0b1020] hover:bg-transparent hover:text-[#0b1020]"
            >
              Get started
            </Button>
          </div>
        </Glass>

        <div className="flex flex-wrap items-end justify-between gap-6">
          <p className="max-w-sm font-sans text-sm text-white/80">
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
                size="lg"
                variant="ghost"
                className="h-12 border-0 bg-transparent px-8 text-[#0b1020] shadow-none hover:bg-transparent hover:text-[#0b1020]"
              >
                Get started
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
                size="lg"
                variant="ghost"
                className="h-12 border-0 bg-transparent px-8 text-[#0b1020] shadow-none hover:bg-transparent hover:text-[#0b1020]"
              >
                View registry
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
  const payload = JSON.stringify(
    {
      component: "GlassText",
      className:
        "text-center font-sans font-semibold leading-none tracking-[-0.06em]",
      props: settings,
    },
    null,
    2,
  );

  return (
    <section data-glass-over-scene className="relative z-10">
      <div className="sticky top-4 z-20 mx-auto w-[min(720px,calc(100%-2rem))]">
        <Glass
          className="flex h-14 items-center justify-between rounded-full px-2 shadow-[0_16px_40px_-8px_#00000066]"
          edgeWidth={22}
          blur={1.6}
          ior={1.55}
          chromatic={0.06}
          split={0.1}
          falloff={48}
        >
          <div className="flex h-full w-full items-center justify-between px-3 text-[#0b1020]">
            <span className="font-sans text-base">twelveux</span>
            <span className="font-sans text-xs tracking-[0.16em]">
              SCROLL THE TYPE
            </span>
          </div>
        </Glass>
      </div>

      <div className="h-[35vh]" />
      <GlassText
        className="mx-auto w-full px-4 text-center font-sans text-[24vw] font-black leading-none tracking-[-0.06em]"
        {...settings}
      >
        GLASS
      </GlassText>
      <div className="h-[45vh]" />
      <GlassText
        className="mx-auto w-full px-4 text-center font-sans text-[16vw] font-black leading-none tracking-[-0.05em]"
        {...settings}
      >
        SITS ON
      </GlassText>
      <div className="h-[40vh]" />
      <GlassText
        className="mx-auto w-full px-4 text-center font-sans text-[14vw] font-black leading-none tracking-[-0.05em]"
        {...settings}
      >
        EVERYTHING
      </GlassText>
      <div className="h-[30vh]" />

      <div className="sticky bottom-4 z-30 mx-auto w-[min(920px,calc(100%-2rem))]">
        <div className="grid gap-4 rounded-2xl border border-border bg-card/90 p-4 text-card-foreground shadow-lg backdrop-blur-md">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm tracking-[0.14em] text-muted-foreground">
              GLASS TEXT PROPS
            </p>
            <button
              type="button"
              className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              onClick={() => setSettings({ ...GLASS_TEXT_DEFAULTS })}
            >
              Reset
            </button>
          </div>
          <Controls settings={settings} onChange={setSettings} hideHeader />
          <label className="grid gap-2">
            <span className="text-xs tracking-[0.14em] text-muted-foreground">
              PASTE THIS BACK
            </span>
            <textarea
              readOnly
              value={payload}
              rows={12}
              className="w-full resize-y rounded-xl border border-border bg-background p-3 font-mono text-xs leading-relaxed text-foreground"
            />
          </label>
        </div>
      </div>
      <div className="h-[8vh]" />
    </section>
  );
}
