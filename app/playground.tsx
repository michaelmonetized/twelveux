"use client";

import * as React from "react";
import Link from "next/link";

import { CopyCommand, CopySnippetButton } from "@/components/copy-command";
import { RegistryShowcase } from "@/components/registry-showcase";
import { WaitlistSection } from "@/components/waitlist-section";
import {
  ALL_PRIMITIVES_INSTALL_CMD,
  GLASS_PRIMITIVE_ITEMS,
  REGISTRY_INDEX_URL,
  REGISTRY_ITEMS,
  REPO_URL,
  SITE_URL,
  type GlassPrimitiveName,
} from "@/lib/registry-meta";
import {
  GlassBadge,
  type GlassBadgeVariant,
} from "@/registry/twelveux/glass-badge";
import {
  GlassButton,
  type GlassButtonRadius,
  type GlassButtonVariant,
} from "@/registry/twelveux/glass-button";
import {
  GlassCard,
  GlassCardAction,
  GlassCardContent,
  GlassCardDescription,
  GlassCardFooter,
  GlassCardHeader,
  GlassCardTitle,
  type GlassCardTone,
} from "@/registry/twelveux/glass-card";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogHeader,
  GlassDialogTitle,
  GlassDialogTrigger,
} from "@/registry/twelveux/glass-dialog";
import {
  GlassCommandPalette,
} from "@/registry/twelveux/blocks/glass-command-palette";
import {
  GlassFormDrawer,
} from "@/registry/twelveux/blocks/glass-form-drawer";
import {
  GlassInput,
  GlassLabel,
} from "@/registry/twelveux/glass-input";
import {
  GlassNav,
  GlassNavActions,
  GlassNavBrand,
  GlassNavLink,
  GlassNavLinks,
  type GlassNavTone,
} from "@/registry/twelveux/glass-nav";
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverTrigger,
} from "@/registry/twelveux/glass-popover";
import {
  GlassSelect,
  GlassSelectContent,
  GlassSelectItem,
  GlassSelectTrigger,
  GlassSelectValue,
} from "@/registry/twelveux/glass-select";
import {
  GlassSheet,
  GlassSheetClose,
  GlassSheetContent,
  GlassSheetDescription,
  GlassSheetFooter,
  GlassSheetHeader,
  GlassSheetTitle,
  GlassSheetTrigger,
} from "@/registry/twelveux/glass-sheet";
import { GlassSwitch } from "@/registry/twelveux/glass-switch";
import {
  GlassTabs,
  GlassTabsContent,
  GlassTabsList,
  GlassTabsTrigger,
  type GlassTabsTone,
} from "@/registry/twelveux/glass-tabs";
import {
  GlassTooltip,
  GlassTooltipContent,
  GlassTooltipTrigger,
} from "@/registry/twelveux/glass-tooltip";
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
    <div id="top" className="overflow-x-clip text-[#f7f1e8] pb-[env(safe-area-inset-bottom)]">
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
            <nav aria-label="Primary" className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[13px] sm:gap-x-4">
              <a href="#primitives" className="text-muted-foreground hover:text-foreground">
                Primitives
              </a>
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
                    Real pen.dev WebGL liquid glass, 12 drop-in Glass primitives, 3 composed starter blocks (Command Palette, Settings Shell &amp; Form Drawer), Max typeface, and Catppuccin phi theme — installable with{" "}
                    <code className="font-mono text-[12px] text-white/95">shadcn add</code>.
                  </p>
                </div>
                <a
                  href="#registry"
                  className="inline-flex w-fit items-center rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 font-sans text-[12px] font-medium text-white hover:bg-white/15"
                >
                  Browse all {REGISTRY_ITEMS.length} items ↓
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

            <PrimitivesShowcase />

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
          <p>twelveux — hosted shadcn/ui registry (12 Glass primitives, Command Palette, Settings Shell, Form Drawer, Glass, Max, Theme, OG)</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/docs" className="hover:text-foreground">
              Docs
            </Link>
            <a
              href={`${SITE_URL}/llms.txt`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              llms.txt
            </a>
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
        className="absolute left-1/2 top-[24%] size-[min(48vw,200px)] -translate-x-1/2 rounded-full shadow-[0_18px_48px_-6px_#00000055] md:left-[72px] md:top-[230px] md:size-[320px] md:translate-x-0"
        {...settings}
      />

      <GlassCard
        tone="dark"
        edgeWidth={80}
        className="absolute inset-x-3 bottom-3 h-auto w-auto rounded-[24px] md:inset-auto md:right-[72px] md:top-[220px] md:h-[360px] md:w-[420px] md:rounded-[36px]"
        contentClassName="gap-2.5 p-4 md:justify-between md:gap-4 md:p-7"
      >
        <GlassCardHeader className="gap-1.5">
          <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-white/85 md:text-[12px]">
            NEW MATERIAL · GLASS CARD
          </p>
          <GlassCardTitle
            as="h2"
            className="text-[20px] font-medium leading-tight text-white md:text-[32px]"
          >
            It sits on everything.
          </GlassCardTitle>
          <GlassCardDescription className="max-w-[32ch] text-[13px] md:text-[15px]">
            Official glass.glsl wrapper with 12 composable primitives plus 3 starter blocks (Command Palette, Settings Shell &amp; Form Drawer). Move your pointer to shift specular light.
          </GlassCardDescription>
        </GlassCardHeader>
        <GlassCardFooter>
          <a
            href="#primitives"
            className="inline-flex w-fit items-center rounded-full bg-white px-3.5 py-1.5 font-sans text-[12px] font-semibold text-[#0b1020] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:px-4 md:py-2 md:text-[13px]"
          >
            Try Glass Primitives ↓
          </a>
        </GlassCardFooter>
      </GlassCard>
    </section>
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
              <CopySnippetButton
                snippet={jsxSnippet}
                label="Copy Glass JSX snippet"
                buttonText="Copy JSX"
                copiedText="Copied JSX"
              />
            ) : null}
            <button
              type="button"
              className="font-sans text-[12px] text-white/70 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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

type DemoTab = "overview" | "overlays" | "forms" | "tokens";
type InstallTarget =
  | "all"
  | GlassPrimitiveName
  | "glass-form-drawer"
  | "glass-command-palette"
  | "glass-settings-shell";

const PRIMITIVE_TAB_COPY: Record<
  DemoTab,
  { label: string; eyebrow: string; title: string; body: string; pill: string; docsHash: string }
> = {
  overview: {
    label: "Overview",
    eyebrow: "12 FREE GLASS PRIMITIVES + 3 BLOCKS",
    title: "Drop-in liquid glass primitives.",
    body: "Card, Nav, Button, Dialog, Tabs, Badge, Input, Switch, Sheet, Popover, Select, and Tooltip — plus Command Palette, Settings Shell, and Form Drawer starter blocks with zero new npm dependencies.",
    pill: "19 free items",
    docsHash: "/docs#items",
  },
  overlays: {
    label: "Overlays & Blocks",
    eyebrow: "WAVE 4–5 OVERLAYS & STARTER BLOCKS",
    title: "Popover, Select, Command Palette & Drawer.",
    body: "Anchored refractive overlays with 0 WebGL contexts while closed, ARIA combobox command palette, multi-section settings shell, and composed Form+Drawer starter block.",
    pill: "Wave 5",
    docsHash: "/docs#wave5-demo",
  },
  forms: {
    label: "Input & Switch",
    eyebrow: "WAVE 3 FORM CONTROLS",
    title: "Refractive inputs & toggles.",
    body: "GlassInput, GlassTextarea, GlassLabel, and GlassSwitch deliver WCAG AA scrims, unclipped focus rings, Space/Enter toggling, and 44px touch targets with zero new runtime dependencies.",
    pill: "Wave 3",
    docsHash: "/docs#wave3-demo",
  },
  tokens: {
    label: "Tokens",
    eyebrow: "THEME-AWARE SURFACES",
    title: "Adapts to Latte, Mocha, or default shadcn.",
    body: "Switch tone to surface to inherit --card, --primary, and --border tokens, or keep dark/light scrims over bright photography.",
    pill: "Tailwind v4",
    docsHash: "/docs#item-theme",
  },
};

const FORM_PANEL_TONE_CLASSES: Record<GlassTabsTone, string> = {
  dark: "border-white/20 bg-black/65 text-white",
  light: "border-slate-900/15 bg-white/88 text-slate-900",
  surface: "border-border bg-card/94 text-card-foreground",
};

const FORM_DRAWER_ITEM = REGISTRY_ITEMS.find((item) => item.name === "glass-form-drawer")!;
const COMMAND_PALETTE_ITEM = REGISTRY_ITEMS.find((item) => item.name === "glass-command-palette")!;
const SETTINGS_SHELL_ITEM = REGISTRY_ITEMS.find((item) => item.name === "glass-settings-shell")!;

const INSTALL_TARGETS: Array<{ id: InstallTarget; label: string; command: string }> = [
  {
    id: "all",
    label: `All ${GLASS_PRIMITIVE_ITEMS.length}`,
    command: ALL_PRIMITIVES_INSTALL_CMD,
  },
  ...GLASS_PRIMITIVE_ITEMS.map((item) => ({
    id: item.name,
    label: item.title.replace("Glass ", ""),
    command: item.installCommand,
  })),
  {
    id: "glass-command-palette",
    label: "Command Palette",
    command: COMMAND_PALETTE_ITEM.installCommand,
  },
  {
    id: "glass-settings-shell",
    label: "Settings Shell",
    command: SETTINGS_SHELL_ITEM.installCommand,
  },
  {
    id: "glass-form-drawer",
    label: "Form Drawer",
    command: FORM_DRAWER_ITEM.installCommand,
  },
];

function PrimitivesShowcase() {
  const [activeTab, setActiveTab] = React.useState<DemoTab>("overview");
  const [cardTone, setCardTone] = React.useState<GlassCardTone>("dark");
  const [buttonVariant, setButtonVariant] = React.useState<GlassButtonVariant>("primary");
  const [buttonRadius, setButtonRadius] = React.useState<GlassButtonRadius>("xl");
  const [badgeVariant, setBadgeVariant] = React.useState<GlassBadgeVariant>("success");
  const [badgeVisible, setBadgeVisible] = React.useState(true);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [demoQuery, setDemoQuery] = React.useState("twelveux-wave4");
  const [demoSwitch, setDemoSwitch] = React.useState(true);
  const [demoSelect, setDemoSelect] = React.useState("liquid-prism");
  const [installTarget, setInstallTarget] = React.useState<InstallTarget>("all");

  const restoreBadgeBtnRef = React.useRef<HTMLButtonElement>(null);

  const navTone: GlassNavTone = cardTone === "clear" ? "dark" : cardTone;
  const tabsTone: GlassTabsTone = cardTone === "clear" ? "dark" : cardTone;
  const tabCopy = PRIMITIVE_TAB_COPY[activeTab];
  const selectedInstall =
    INSTALL_TARGETS.find((entry) => entry.id === installTarget) ?? INSTALL_TARGETS[0];

  function handleDismissBadge() {
    setBadgeVisible(false);
    window.requestAnimationFrame(() => {
      restoreBadgeBtnRef.current?.focus();
    });
  }

  const tabPanelJsx =
    activeTab === "overlays"
      ? `      <div className="grid max-w-lg gap-3 rounded-[28px] border border-white/20 bg-black/65 p-6">
        <GlassLabel htmlFor="glass-preset" tone="${tabsTone}">Optical preset</GlassLabel>
        <GlassSelect defaultValue="liquid-prism" tone="${tabsTone}">
          <GlassSelectTrigger id="glass-preset"><GlassSelectValue /></GlassSelectTrigger>
          <GlassSelectContent tone="${tabsTone}">
            <GlassSelectItem value="liquid-prism">Liquid Prism</GlassSelectItem>
            <GlassSelectItem value="soft-frost">Soft Frost</GlassSelectItem>
          </GlassSelectContent>
        </GlassSelect>
        <GlassFormDrawer tone="${tabsTone}" />
      </div>`
      : activeTab === "forms"
        ? `      <div className="grid max-w-lg gap-3 rounded-[28px] border border-white/20 bg-black/65 p-6">
        <GlassLabel htmlFor="project-slug" tone="${tabsTone}">Project slug</GlassLabel>
        <GlassInput id="project-slug" tone="${tabsTone}" defaultValue="twelveux-wave4" />
        <div className="flex items-center justify-between gap-3">
          <GlassLabel htmlFor="live-refraction" tone="${tabsTone}">Specular refraction</GlassLabel>
          <GlassSwitch id="live-refraction" tone="${tabsTone}" defaultChecked />
        </div>
      </div>`
        : `      <GlassCard tone="${cardTone}" interactive className="max-w-lg">
        <GlassCardHeader>
          <GlassCardTitle as="h3">${tabCopy.title}</GlassCardTitle>
          <GlassCardDescription>${tabCopy.body}</GlassCardDescription>
        </GlassCardHeader>
      </GlassCard>`;

  const generatedJsx = `<section data-glass-over-scene className="relative">
  <img data-glass-scene src="/scene.jpg" alt="" className="absolute inset-0 size-full object-cover" />

  <GlassNav tone="${navTone}" aria-label="Site navigation">
    <GlassNavBrand>twelveux</GlassNavBrand>
    <GlassNavLinks>
      <GlassNavLink href="#primitives" active>Primitives</GlassNavLink>
      <GlassNavLink href="/docs">Docs</GlassNavLink>
    </GlassNavLinks>
  </GlassNav>

  <GlassTabs defaultValue="${activeTab}" tone="${tabsTone}">
    <GlassTabsList aria-label="Showcase views">
      <GlassTabsTrigger value="overview">Overview</GlassTabsTrigger>
      <GlassTabsTrigger value="overlays">Overlays &amp; Blocks</GlassTabsTrigger>
      <GlassTabsTrigger value="forms">Input & Switch</GlassTabsTrigger>
      <GlassTabsTrigger value="tokens">Tokens</GlassTabsTrigger>
    </GlassTabsList>
    <GlassTabsContent value="${activeTab}">
${tabPanelJsx}
    </GlassTabsContent>
  </GlassTabs>

  <GlassBadge variant="${badgeVariant}" dot pulse>Live WebGL</GlassBadge>

  <GlassDialog>
    <GlassDialogTrigger asChild>
      <GlassButton variant="${buttonVariant}" radius="${buttonRadius}" size="lg">
        Open GlassDialog
      </GlassButton>
    </GlassDialogTrigger>
    <GlassDialogContent tone="${cardTone}">
      <GlassDialogHeader>
        <GlassDialogTitle>Liquid Glass Dialog</GlassDialogTitle>
        <GlassDialogDescription>Refractive modal with focus trap and Escape handling.</GlassDialogDescription>
      </GlassDialogHeader>
    </GlassDialogContent>
  </GlassDialog>
</section>`;

  return (
    <section
      id="primitives"
      aria-labelledby="primitives-heading"
      className="grid gap-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
            Live WebGL primitives stage
          </p>
          <h2
            id="primitives-heading"
            className="mt-1 font-sans text-[24px] font-medium tracking-tight text-white md:text-[30px]"
          >
            All {GLASS_PRIMITIVE_ITEMS.length} interactive Glass primitives over photography
          </h2>
        </div>
        <Link
          href="/docs#items"
          className="font-sans text-[13px] font-medium text-primary underline-offset-4 hover:underline"
        >
          Read primitive API &amp; snippets →
        </Link>
      </div>

      {/* Live WebGL stage: strictly <=6 contexts closed / <=7 open (never nesting Glass inside Glass) */}
      <div
        data-glass-over-scene
        className="relative isolate overflow-hidden rounded-[24px] md:rounded-[32px]"
      >
        <img
          data-glass-scene
          src="/scene.jpg"
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-black/30" />

        <div className="relative flex min-h-[420px] flex-col justify-between gap-7 p-4 md:min-h-[500px] md:gap-10 md:p-8">
          <GlassNav
            tone={navTone}
            aria-label="Glass primitives demo navigation"
          >
            <GlassNavBrand>twelveux</GlassNavBrand>
            <GlassNavLinks>
              <GlassNavLink href="#primitives" active>
                Stage
              </GlassNavLink>
              <GlassNavLink href="#registry">
                Registry ({REGISTRY_ITEMS.length})
              </GlassNavLink>
              <GlassNavLink asChild>
                <Link href="/kit">GlassStage</Link>
              </GlassNavLink>
            </GlassNavLinks>
            <GlassNavActions>
              <Link
                href="/docs"
                className="inline-flex min-h-9 items-center rounded-full border border-current/20 bg-current/15 px-3 py-1 font-sans text-[12px] font-semibold text-current transition-colors hover:bg-current/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current"
              >
                Docs
              </Link>
            </GlassNavActions>
          </GlassNav>

          <GlassTabs
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as DemoTab)}
            tone={tabsTone}
            className="gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <GlassTabsList aria-label="Glass primitives walkthrough">
                {(["overview", "overlays", "forms", "tokens"] as const).map((tabKey) => (
                  <GlassTabsTrigger key={tabKey} value={tabKey}>
                    {PRIMITIVE_TAB_COPY[tabKey].label}
                  </GlassTabsTrigger>
                ))}
              </GlassTabsList>

              <div className="flex items-center gap-2">
                {badgeVisible ? (
                  <GlassBadge
                    variant={badgeVariant}
                    dot
                    pulse
                    onDismiss={handleDismissBadge}
                    dismissLabel="Dismiss live GlassBadge preview"
                  >
                    Live · {badgeVariant}
                  </GlassBadge>
                ) : (
                  <button
                    ref={restoreBadgeBtnRef}
                    type="button"
                    onClick={() => setBadgeVisible(true)}
                    className="inline-flex min-h-9 items-center rounded-full border border-white/30 bg-black/65 px-3.5 py-1.5 font-sans text-[12px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Restore badge
                  </button>
                )}
              </div>
            </div>

            <div className="grid min-w-0 grid-cols-1 items-end gap-6 lg:grid-cols-[minmax(0,540px)_1fr]">
              {(["overview", "tokens"] as const).map((tabKey) => {
                const copy = PRIMITIVE_TAB_COPY[tabKey];
                return (
                  <GlassTabsContent key={tabKey} value={tabKey}>
                    <GlassCard tone={cardTone} interactive>
                      <GlassCardHeader>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-current/80">
                          {copy.eyebrow}
                        </p>
                        <GlassCardTitle as="h3">{copy.title}</GlassCardTitle>
                        <GlassCardAction>
                          <span className="rounded-full border border-current/25 bg-current/10 px-2.5 py-0.5 font-mono text-[11px] font-medium">
                            {copy.pill}
                          </span>
                        </GlassCardAction>
                        <GlassCardDescription>{copy.body}</GlassCardDescription>
                      </GlassCardHeader>
                      <GlassCardContent>
                        <p className="font-mono text-[11px] text-current/80">
                          Active props: tone=&quot;{cardTone}&quot; · button=&quot;{buttonVariant}/{buttonRadius}&quot; · badge=&quot;{badgeVariant}&quot;
                        </p>
                      </GlassCardContent>
                      <GlassCardFooter>
                        <Link
                          href={copy.docsHash}
                          className="inline-flex min-h-9 items-center rounded-full border border-current/25 bg-current/15 px-3.5 py-1.5 font-sans text-[12px] font-semibold text-current transition-colors hover:bg-current/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current"
                        >
                          Inspect primitive docs →
                        </Link>
                      </GlassCardFooter>
                    </GlassCard>
                  </GlassTabsContent>
                );
              })}

              {/* Non-glass backing container for Wave 4 live GlassSelect + GlassPopover + GlassTooltip + GlassFormDrawer (<=1 WebGL context closed) */}
              <GlassTabsContent value="overlays">
                <div
                  className={`grid min-w-0 grid-cols-1 gap-4 rounded-[28px] border p-5 shadow-[0_22px_56px_-8px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-6 ${FORM_PANEL_TONE_CLASSES[tabsTone]}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] opacity-80">
                        {PRIMITIVE_TAB_COPY.overlays.eyebrow}
                      </p>
                      <h3 className="mt-0.5 font-sans text-[20px] font-semibold leading-snug tracking-tight">
                        {PRIMITIVE_TAB_COPY.overlays.title}
                      </h3>
                    </div>
                    <span className="rounded-full border border-current/25 bg-current/10 px-2.5 py-0.5 font-mono text-[11px] font-medium">
                      {PRIMITIVE_TAB_COPY.overlays.pill}
                    </span>
                  </div>

                  <div className="grid min-w-0 grid-cols-1 gap-1.5">
                    <GlassLabel htmlFor="playground-wave4-select" tone={tabsTone}>
                      Optical preset
                    </GlassLabel>
                    <GlassSelect
                      value={demoSelect}
                      onValueChange={setDemoSelect}
                      tone={tabsTone}
                    >
                      <GlassSelectTrigger id="playground-wave4-select">
                        <GlassSelectValue placeholder="Choose a preset" />
                      </GlassSelectTrigger>
                      <GlassSelectContent tone={tabsTone}>
                        <GlassSelectItem value="liquid-prism">Liquid Prism</GlassSelectItem>
                        <GlassSelectItem value="soft-frost">Soft Frost</GlassSelectItem>
                        <GlassSelectItem value="deep-lens">Deep Lens</GlassSelectItem>
                      </GlassSelectContent>
                    </GlassSelect>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <GlassPopover>
                      <GlassPopoverTrigger className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-current/25 bg-current/10 px-3.5 py-1.5 font-sans text-[12px] font-semibold text-current transition-colors hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
                        Open Popover
                      </GlassPopoverTrigger>
                      <GlassPopoverContent tone={tabsTone} side="top" align="start">
                        <p className="font-sans text-[13px] font-semibold">Anchored GlassPopover</p>
                        <p className="font-sans text-[12px] opacity-85">
                          Active preset: <strong>{demoSelect}</strong>. Press Escape to restore focus.
                        </p>
                        <GlassPopoverClose className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-current/25 bg-current/10 px-3 py-1 font-sans text-[12px] font-semibold text-current hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
                          Close
                        </GlassPopoverClose>
                      </GlassPopoverContent>
                    </GlassPopover>

                    <GlassTooltip delayDuration={150}>
                      <GlassTooltipTrigger className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-current/25 bg-current/10 px-3.5 py-1.5 font-sans text-[12px] font-medium text-current transition-colors hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
                        Hover Tooltip
                      </GlassTooltipTrigger>
                      <GlassTooltipContent side="top" tone={tabsTone}>
                        Zero layout shift · WCAG 1.4.13 hoverable tooltip.
                      </GlassTooltipContent>
                    </GlassTooltip>

                    <GlassFormDrawer
                      side="right"
                      tone={tabsTone}
                      trigger={
                        <button
                          type="button"
                          className={`inline-flex min-h-11 cursor-pointer items-center rounded-full bg-primary px-4 py-1.5 font-sans text-[12px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 ${tabsTone === "light" ? "focus-visible:outline-slate-900" : "focus-visible:outline-primary"} forced-colors:border forced-colors:border-[ButtonText]`}
                        >
                          Form Drawer
                        </button>
                      }
                    />

                    <GlassCommandPalette
                      tone={tabsTone}
                      trigger={
                        <button
                          type="button"
                          className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-current/25 bg-current/10 px-3.5 py-1.5 font-sans text-[12px] font-semibold text-current transition-colors hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                        >
                          Command Palette
                        </button>
                      }
                    />
                  </div>
                </div>
              </GlassTabsContent>

              {/* Non-glass backing container for Wave 3 live GlassInput + GlassSwitch (zero Glass nesting) */}
              <GlassTabsContent value="forms">
                <div
                  className={`grid min-w-0 grid-cols-1 gap-4 rounded-[28px] border p-5 shadow-[0_22px_56px_-8px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-6 ${FORM_PANEL_TONE_CLASSES[tabsTone]}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] opacity-80">
                        {PRIMITIVE_TAB_COPY.forms.eyebrow}
                      </p>
                      <h3 className="mt-0.5 font-sans text-[20px] font-semibold leading-snug tracking-tight">
                        {PRIMITIVE_TAB_COPY.forms.title}
                      </h3>
                    </div>
                    <span className="rounded-full border border-current/25 bg-current/10 px-2.5 py-0.5 font-mono text-[11px] font-medium">
                      {PRIMITIVE_TAB_COPY.forms.pill}
                    </span>
                  </div>

                  <div className="grid min-w-0 grid-cols-1 gap-1.5">
                    <GlassLabel htmlFor="playground-wave3-input" tone={tabsTone}>
                      Project slug
                    </GlassLabel>
                    <GlassInput
                      id="playground-wave3-input"
                      tone={tabsTone}
                      value={demoQuery}
                      onChange={(event) => setDemoQuery(event.target.value)}
                      placeholder="twelveux-app"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-current/15 bg-current/5 px-3.5 py-2">
                    <GlassLabel htmlFor="playground-wave3-switch" tone={tabsTone}>
                      Specular refraction ({demoSwitch ? "On" : "Off"})
                    </GlassLabel>
                    <GlassSwitch
                      id="playground-wave3-switch"
                      tone={tabsTone}
                      checked={demoSwitch}
                      onCheckedChange={setDemoSwitch}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href="/docs#wave3-demo"
                      className="inline-flex min-h-11 items-center rounded-full border border-current/25 bg-current/15 px-3.5 py-1.5 font-sans text-[12px] font-semibold text-current transition-colors hover:bg-current/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current"
                    >
                      Open full Wave 3 demo →
                    </Link>
                  </div>
                </div>
              </GlassTabsContent>

              <div className="flex flex-col items-start gap-3 lg:items-end">
                <div className="flex flex-wrap items-center gap-3">
                  <GlassDialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <GlassDialogTrigger asChild>
                      <GlassButton
                        variant={buttonVariant}
                        radius={buttonRadius}
                        size="lg"
                      >
                        Open GlassDialog
                      </GlassButton>
                    </GlassDialogTrigger>
                    <GlassDialogContent tone={cardTone} size="default">
                      <GlassDialogHeader>
                        <GlassDialogTitle>Live Refractive GlassDialog</GlassDialogTitle>
                        <GlassDialogDescription>
                          Built on Radix Dialog and Glass. Uses zero WebGL contexts while closed,
                          traps focus, restores focus on Escape, and automatically crops the scene
                          behind the portal.
                        </GlassDialogDescription>
                      </GlassDialogHeader>
                      <div className="overflow-x-auto rounded-xl border border-current/15 bg-current/10 p-3.5 font-mono text-[12px] leading-relaxed">
                        npx shadcn@latest add {SITE_URL}/r/glass-dialog.json
                      </div>
                      <GlassDialogFooter>
                        <GlassDialogClose asChild>
                          <button
                            type="button"
                            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-current/25 bg-current/10 px-4 py-2 font-sans text-[13px] font-semibold text-current transition-colors hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                          >
                            Close
                          </button>
                        </GlassDialogClose>
                        <Link
                          href="/docs#item-glass-dialog"
                          onClick={() => setDialogOpen(false)}
                          className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-4 py-2 font-sans text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                          Read GlassDialog docs →
                        </Link>
                      </GlassDialogFooter>
                    </GlassDialogContent>
                  </GlassDialog>

                  <GlassSheet open={sheetOpen} onOpenChange={setSheetOpen}>
                    <GlassSheetTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex min-h-12 cursor-pointer items-center rounded-full border border-white/35 bg-black/65 px-5 py-2.5 font-sans text-[14px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        Open GlassSheet
                      </button>
                    </GlassSheetTrigger>
                    <GlassSheetContent side="right" tone={cardTone} size="default">
                      <GlassSheetHeader>
                        <GlassSheetTitle>Live Refractive GlassSheet</GlassSheetTitle>
                        <GlassSheetDescription>
                          Slide-over drawer built on Radix Dialog and Glass. Supports right, left,
                          top, and bottom sides with 0 WebGL contexts while closed.
                        </GlassSheetDescription>
                      </GlassSheetHeader>
                      <div className="rounded-xl border border-current/15 bg-current/10 p-3.5 font-mono text-[12px] leading-relaxed break-all">
                        npx shadcn@latest add {SITE_URL}/r/glass-sheet.json
                      </div>
                      <GlassSheetFooter>
                        <GlassSheetClose asChild>
                          <button
                            type="button"
                            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-current/25 bg-current/10 px-4 py-2 font-sans text-[13px] font-semibold text-current transition-colors hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                          >
                            Close
                          </button>
                        </GlassSheetClose>
                        <Link
                          href="/docs#item-glass-sheet"
                          onClick={() => setSheetOpen(false)}
                          className={`inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-4 py-2 font-sans text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 ${cardTone === "light" ? "focus-visible:outline-slate-900" : "focus-visible:outline-primary"} forced-colors:border forced-colors:border-[ButtonText]`}
                        >
                          Read GlassSheet docs →
                        </Link>
                      </GlassSheetFooter>
                    </GlassSheetContent>
                  </GlassSheet>

                  <Link
                    href="/docs"
                    className="inline-flex min-h-12 items-center rounded-full border border-white/35 bg-black/60 px-6 py-2.5 font-sans text-[14px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Browse docs
                  </Link>
                </div>
                <p className="max-w-xs rounded-xl bg-black/60 px-3 py-1.5 font-sans text-[12px] leading-relaxed text-white/90 backdrop-blur-sm lg:text-right">
                  Try Overlays &amp; Blocks (Command Palette, Form Drawer, Popover, Select &amp; Tooltip), open GlassDialog/GlassSheet, or visit Docs for GlassSettingsShell + Mocha/Latte preview.
                </p>
              </div>
            </div>
          </GlassTabs>
        </div>
      </div>

      {/* Docked controls + segmented CLI install bar */}
      <div className="grid gap-4 rounded-[24px] border border-white/10 bg-white/5 p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-mono text-[12px] tracking-[0.14em] text-white/80">
            PRIMITIVE CONTROLS &amp; INSTALL
          </h3>
          <CopySnippetButton
            snippet={generatedJsx}
            label="Copy live Glass Primitives JSX snippet"
            buttonText="Copy JSX"
            copiedText="Copied JSX"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-2">
            <span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-white/70">
              Card / Nav / Dialog / Tabs tone
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Surface tone">
              {(["dark", "light", "surface", "clear"] as const).map((tone) => (
                <button
                  key={tone}
                  type="button"
                  aria-pressed={cardTone === tone}
                  onClick={() => setCardTone(tone)}
                  className={
                    cardTone === tone
                      ? "min-h-9 rounded-lg bg-primary px-3 py-1 font-mono text-[12px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary forced-colors:underline"
                      : "min-h-9 rounded-lg border border-white/15 bg-white/8 px-3 py-1 font-mono text-[12px] text-white/85 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  }
                >
                  {tone}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-white/70">
              Button variant
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="GlassButton variant">
              {(["primary", "default", "subtle", "outline"] as const).map((variant) => (
                <button
                  key={variant}
                  type="button"
                  aria-pressed={buttonVariant === variant}
                  onClick={() => setButtonVariant(variant)}
                  className={
                    buttonVariant === variant
                      ? "min-h-9 rounded-lg bg-primary px-3 py-1 font-mono text-[12px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary forced-colors:underline"
                      : "min-h-9 rounded-lg border border-white/15 bg-white/8 px-3 py-1 font-mono text-[12px] text-white/85 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  }
                >
                  {variant}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-white/70">
              Button SDF radius
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="GlassButton radius">
              {(["md", "lg", "xl", "full"] as const).map((radius) => (
                <button
                  key={radius}
                  type="button"
                  aria-pressed={buttonRadius === radius}
                  onClick={() => setButtonRadius(radius)}
                  className={
                    buttonRadius === radius
                      ? "min-h-9 rounded-lg bg-primary px-3 py-1 font-mono text-[12px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary forced-colors:underline"
                      : "min-h-9 rounded-lg border border-white/15 bg-white/8 px-3 py-1 font-mono text-[12px] text-white/85 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  }
                >
                  {radius}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-white/70">
              Badge variant
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="GlassBadge variant">
              {(
                ["default", "primary", "success", "warning", "destructive", "outline"] as const
              ).map((variant) => (
                <button
                  key={variant}
                  type="button"
                  aria-pressed={badgeVariant === variant}
                  onClick={() => {
                    setBadgeVariant(variant);
                    setBadgeVisible(true);
                  }}
                  className={
                    badgeVariant === variant
                      ? "min-h-9 rounded-lg bg-primary px-2.5 py-1 font-mono text-[11px] font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary forced-colors:underline"
                      : "min-h-9 rounded-lg border border-white/15 bg-white/8 px-2.5 py-1 font-mono text-[11px] text-white/85 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  }
                >
                  {variant}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 pt-4 lg:flex-row lg:items-center">
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Select primitive install command"
          >
            {INSTALL_TARGETS.map((target) => (
              <button
                key={target.id}
                type="button"
                aria-pressed={installTarget === target.id}
                onClick={() => setInstallTarget(target.id)}
                className={
                  installTarget === target.id
                    ? "min-h-9 rounded-lg bg-white px-3 py-1 font-sans text-[12px] font-semibold text-[#0b1020] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary forced-colors:underline"
                    : "min-h-9 rounded-lg border border-white/15 bg-white/8 px-3 py-1 font-sans text-[12px] font-medium text-white/85 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                }
              >
                {target.label}
              </button>
            ))}
          </div>
          <CopyCommand
            command={selectedInstall.command}
            label={`Copy ${selectedInstall.label} shadcn add command`}
            className="flex-1"
          />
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
      <GlassNav
        sticky
        aria-label="Scroll chapter navigation"
        wrapperClassName="mx-auto w-[min(720px,calc(100%-1.5rem))]"
      >
        <GlassNavBrand>twelveux</GlassNavBrand>
        <GlassNavLinks>
          <GlassNavLink href="#top">Top</GlassNavLink>
          <GlassNavLink href="#primitives">Primitives</GlassNavLink>
          <GlassNavLink href="#text-props">Controls</GlassNavLink>
          <GlassNavLink href="#waitlist">Notify</GlassNavLink>
        </GlassNavLinks>
      </GlassNav>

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

      <div
        id="text-props"
        className="relative z-30 mx-auto mb-6 w-[min(920px,calc(100%-1.5rem))] md:sticky md:bottom-4"
      >
        <div className="grid max-h-[70svh] gap-4 overflow-y-auto rounded-2xl border border-border bg-card/95 p-4 text-card-foreground shadow-lg backdrop-blur-md md:max-h-none md:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-mono text-[12px] tracking-[0.14em] text-muted-foreground">
              GLASS TEXT PROPS
            </h2>
            <button
              type="button"
              className="font-sans text-[12px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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
              <CopySnippetButton
                snippet={snippet}
                label="Copy GlassText JSX snippet"
                buttonText="Copy JSX"
                copiedText="Copied JSX"
              />
            </div>
            <pre className="overflow-x-auto rounded-xl border border-border bg-background p-3 font-mono text-[11px] leading-relaxed text-foreground">
              <code>{snippet}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
