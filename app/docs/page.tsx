import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ExternalLink } from "lucide-react"

import { CopyCommand, CopySnippetButton } from "@/components/copy-command"
import { DocsThemePreviewShell } from "@/components/docs-theme-preview-shell"
import { WaitlistSection } from "@/components/waitlist-section"
import { buildDocsJsonLd, serializeJsonLd } from "@/lib/json-ld"
import {
  ALL_PRIMITIVES_INSTALL_CMD,
  GLASS_PRIMITIVE_ITEMS,
  GLASS_PRIMITIVE_PRESETS,
  MAX_WEIGHTS,
  NAMESPACE_CONFIG_SNIPPET,
  REGISTRY_INDEX_URL,
  REGISTRY_ITEMS,
  REPO_URL,
  SITE_URL,
  type GlassPrimitiveName,
} from "@/lib/registry-meta"
import { GLASS_DEFAULTS, GLASS_TEXT_DEFAULTS } from "@/registry/twelveux/glass/defaults"

export const metadata: Metadata = {
  title: "Docs & Quickstart",
  description:
    "Install all 19 twelveux shadcn/ui registry items (Glass, 12 Glass primitives, 3 composed starter blocks including GlassCommandPalette, GlassSettingsShell, and GlassFormDrawer, Max typeface, Catppuccin phi theme, and OG / Glass Kit) via direct live URLs or @twelveux namespace.",
  alternates: {
    canonical: "/docs",
  },
  openGraph: {
    type: "website",
    siteName: "twelveux",
    title: "Docs & Quickstart | twelveux",
    description:
      "Install all 19 twelveux shadcn/ui registry items including GlassCommandPalette, GlassSettingsShell, GlassFormDrawer, and all 12 Glass primitives via direct URLs or @twelveux namespace.",
    url: `${SITE_URL}/docs`,
  },
  twitter: {
    card: "summary_large_image",
    title: "Docs & Quickstart | twelveux",
    description:
      "Install all 19 twelveux shadcn/ui registry items including GlassCommandPalette, GlassSettingsShell, GlassFormDrawer, and 12 Glass primitives via direct live URLs or @twelveux namespace.",
  },
}

const PROP_DESCRIPTIONS: Record<keyof typeof GLASS_DEFAULTS, string> = {
  ior: "Index of refraction (1.0 – 2.0).",
  chromatic: "Chromatic aberration dispersion across R/G/B channels (0 – 0.2).",
  edgeWidth: "Bevel/refraction rim width in pixels (1 – 200).",
  specPower: "Specular highlight sharpness exponent (1 – 128).",
  specIntensity: "Specular highlight brightness multiplier (0 – 2).",
  fresnelIntensity: "Grazing-angle Fresnel rim glow multiplier (0 – 2).",
  blur: "Golden-angle spiral lens blur radius (0 – 5).",
  split: "Channel split ratio relative to blur radius (0 – 1).",
  splitAngle: "Angle of chromatic split in degrees (0 – 360).",
  falloff: "Distance in pixels over which rim blur & split fade (0 – 300).",
}

const PRIMITIVE_ITEM_NOTES: Record<GlassPrimitiveName, string> = {
  "glass-card":
    "Auto-installs glass. Place inside a data-glass-over-scene or data-glass-capture container. Avoid nesting another Glass surface inside GlassCard — use standard buttons/links inside slots.",
  "glass-nav":
    "Auto-installs glass and @radix-ui/react-slot. Place inside a data-glass-over-scene or data-glass-capture container, pass a unique aria-label for multiple nav landmarks, and pair sticky with overflow-x-clip.",
  "glass-button":
    "Auto-installs glass and @radix-ui/react-slot. Place over a data-glass-over-scene or data-glass-capture backdrop. Provide aria-label for icon-only buttons and avoid nesting inside another Glass surface.",
  "glass-dialog":
    "Auto-installs glass, @radix-ui/react-dialog, and lucide-react. Consumes 0 WebGL contexts while closed. Always render GlassDialogTitle and GlassDialogDescription (or aria-describedby={undefined}). Reserve tone=\"clear\" for dark backdrops. Existing glass users upgrading should pass --overwrite so components/ui/glass/capture.ts picks up [data-glass-ignore] portal support.",
  "glass-tabs":
    "Auto-installs glass and @radix-ui/react-tabs. GlassTabsList uses one shared WebGL context for the entire tab bar. GlassTabsContent is plain by default (safe for GlassCard children) or accepts glass / glass={{ ... }} for a standalone refractive panel. Supports orientation=\"vertical\" with rounded-2xl vertical layout.",
  "glass-badge":
    "Auto-installs glass, @radix-ui/react-slot, and lucide-react. Pass staged for zero-extra-context chips inside <GlassStage> or dense tag lists (optical glass overrides apply when staged is false). Non-staged GlassBadge renders a <div> via <Glass> — avoid placing inside <p> or heading elements. When using onDismiss, pass a descriptive dismissLabel; onDismiss is ignored when asChild is true.",
  "glass-input":
    "Auto-installs glass and @radix-ui/react-label. Exports GlassInput, GlassTextarea, and GlassLabel with React 18/19 forwardRef support, WCAG AA scrims, unclipped focus rings, aria-invalid and disabled states, and optional staged mode for <GlassStage>. Pair inputs with <GlassLabel htmlFor=\"...\"> and avoid nesting inside another Glass surface.",
  "glass-switch":
    "Auto-installs glass with zero extra npm dependencies. Native <button type=\"button\" role=\"switch\"> supporting controlled/uncontrolled state, Space/Enter keyboard toggling, >=44×44px touchTarget wrapper by default, forced-colors state tokens, and staged mode. Associate labels via <GlassLabel htmlFor={id}> rather than wrapping inside <label> or <p>.",
  "glass-sheet":
    "Auto-installs glass, @radix-ui/react-dialog, and lucide-react. Consumes 0 WebGL contexts while closed and supports right, left, top, and bottom sides with safe-area insets and a 44×44px close button. Always render GlassSheetTitle and GlassSheetDescription (or aria-describedby={undefined}). Existing glass users upgrading should pass --overwrite so components/ui/glass/capture.ts picks up [data-glass-ignore] portal support.",
  "glass-popover":
    "Auto-installs glass and @radix-ui/react-slot with zero extra npm dependencies. Mounts 0 WebGL contexts while closed, portals into the nearest [role=\"dialog\"] or document.body, flips/clamps within the viewport, and intercepts Escape on window capture so nested popovers never close parent sheets. Existing glass users upgrading should pass --overwrite for data-glass-over-scene=\"false\" opt-out support.",
  "glass-select":
    "Auto-installs glass and lucide-react with zero extra npm dependencies. Native <button role=\"combobox\"> supports <GlassLabel htmlFor={id}> and <label htmlFor={id}>, full ArrowUp/ArrowDown/Home/End/Enter/Space/Escape + typeahead navigation, >=44px mobile tap targets, aria-invalid/disabled states, hidden form input, and staged mode for <GlassStage> or GlassSheet.",
  "glass-tooltip":
    "Auto-installs glass and @radix-ui/react-slot with zero extra npm dependencies. WCAG 1.4.13 hoverable, dismissible, and persistent tooltip with merged aria-describedby, instant keyboard focus open, touch tap suppression, Escape dismiss, 0 WebGL contexts while closed, and 0.0px CLS.",
}

const PRIMITIVE_PROPS_ROWS = [
  {
    component: "GlassCard",
    props:
      'tone?: "dark" | "light" | "surface" | "clear" · interactive?: boolean · contentClassName?: string · ...GlassProps',
    notes:
      'Default tone="dark" meets WCAG AA over bright photography; tone="surface" adapts to Catppuccin Latte/Mocha or default shadcn --card tokens. Reserve tone="clear" for dark backdrops. Use GlassCardTitle as="h2"|"h3" for semantic headings.',
  },
  {
    component: "GlassNav / GlassNavLink",
    props:
      'tone?: "dark" | "light" | "surface" · sticky?: boolean · as?: "nav" | "div" · barClassName?: string · GlassNavLink: active?: boolean · asChild?: boolean',
    notes:
      'Pass a unique aria-label when rendering multiple <nav> landmarks. Use as="div" for non-nav decorative glass bars. Pair sticky with overflow-x-clip (not overflow-x-hidden) on page ancestors.',
  },
  {
    component: "GlassButton",
    props:
      'variant?: "default" | "primary" | "subtle" | "outline" · size?: "sm" | "default" | "lg" | "icon" · radius?: "md" | "lg" | "xl" | "full" · fullWidth?: boolean · asChild?: boolean · glass?: Partial<GlassSettings>',
    notes:
      'Radius updates both button corners and WebGL SDF live. Defaults to type="button" when not asChild. Provide aria-label (and aria-hidden="true" on icons) when using size="icon".',
  },
  {
    component: "GlassDialog / GlassDialogContent",
    props:
      'tone?: "dark" | "light" | "surface" | "clear" · size?: "sm" | "default" | "lg" | "xl" · backdrop?: "auto" | "scene" | "capture" · showCloseButton?: boolean · closeLabel?: string · container?: HTMLElement | null · overlayClassName?: string · glassClassName?: string · glass?: Partial<GlassSettings>',
    notes:
      'Portals cleanly with 0 WebGL contexts while closed. Default backdrop="auto" uses fast cropping when a visible img[data-glass-scene] exists and falls back to DOM capture (excluding [data-glass-ignore]) otherwise. Reserve tone="clear" for dark backdrops only; pair with GlassDialogTitle + GlassDialogDescription (or aria-describedby={undefined}).',
  },
  {
    component: "GlassTabs / GlassTabsList / GlassTabsContent",
    props:
      'GlassTabs: tone?: "dark" | "light" | "surface" · size?: "sm" | "default" | "lg" · orientation?: "horizontal" | "vertical" · GlassTabsList: fullWidth?: boolean · glass?: Partial<GlassSettings> · glassClassName?: string · GlassTabsContent: glass?: boolean | Partial<GlassSettings> · glassClassName?: string',
    notes:
      'GlassTabsList renders one shared WebGL surface with inverted WCAG AA active pills and roving tabindex. Leave GlassTabsContent plain (default) when placing GlassCard inside; enable glass only on standalone panels.',
  },
  {
    component: "GlassBadge",
    props:
      'variant?: "default" | "primary" | "success" | "warning" | "destructive" | "outline" · size?: "sm" | "default" | "lg" · dot?: boolean · pulse?: boolean · onDismiss?: () => void · dismissLabel?: string · asChild?: boolean · staged?: boolean · glass?: Partial<GlassSettings> · glassClassName?: string',
    notes:
      'All 6 variants use WCAG AA small-text scrims and a 24×24px dismiss button. Use staged inside <GlassStage> (0 dedicated WebGL contexts; backdrop-blur auto-disables when GlassStage is active). Non-staged badges render a <div> via <Glass> — avoid nesting inside <p> or headings.',
  },
  {
    component: "GlassInput / GlassTextarea / GlassLabel",
    props:
      'GlassInput: tone?: "dark" | "light" | "surface" · size?: "sm" | "default" | "lg" · htmlSize?: number · staged?: boolean · glass?: Partial<GlassSettings> · glassClassName?: string · GlassTextarea: tone · staged · glass · glassClassName · GlassLabel: tone · disabled',
    notes:
      'Forwards refs cleanly to native <input>, <textarea>, and Radix Label. Uses 16px mobile font sizing (preventing iOS Safari auto-zoom), WCAG AA placeholder contrast, tone-specific aria-invalid borders/rings, and forced-colors FieldText/Highlight outlines.',
  },
  {
    component: "GlassSwitch",
    props:
      'checked?: boolean · defaultChecked?: boolean · onCheckedChange?: (checked: boolean) => void · tone?: "dark" | "light" | "surface" · size?: "sm" | "default" | "lg" · touchTarget?: boolean · staged?: boolean · name?: string · value?: string · form?: string · required?: boolean · glass?: Partial<GlassSettings>',
    notes:
      'Zero extra npm dependencies. Renders a native <button type="button" role="switch"> covering a >=44×44px hit area (when touchTarget is true) with sibling refractive pill track, WCAG 1.4.11 >=3:1 thumb contrast, forced-colors Highlight tokens, and reduced-motion fallbacks.',
  },
  {
    component: "GlassSheet / GlassSheetContent",
    props:
      'side?: "right" | "left" | "top" | "bottom" · tone?: "dark" | "light" | "surface" | "clear" · size?: "sm" | "default" | "lg" · backdrop?: "auto" | "scene" | "capture" · showCloseButton?: boolean · closeLabel?: string · container?: HTMLElement | null · overlayClassName?: string · glassClassName?: string · glass?: Partial<GlassSettings>',
    notes:
      'Slide-over drawer built on Radix Dialog with 0 WebGL contexts while closed, focus trap, Escape close, safe-area inset padding, scrollable body with scroll-pt-16 (WCAG 2.2 Focus Not Obscured), and a 44×44px close button.',
  },
  {
    component: "GlassPopover / GlassPopoverContent",
    props:
      'GlassPopover: open · defaultOpen · onOpenChange · GlassPopoverTrigger: asChild · GlassPopoverContent: tone?: "dark" | "light" | "surface" | "clear" · side?: "top" | "right" | "bottom" | "left" · align?: "start" | "center" | "end" · sideOffset?: number · backdrop?: "auto" | "scene" | "capture" · container?: HTMLElement | null · glass?: Partial<GlassSettings>',
    notes:
      'Zero extra npm dependencies. Mounts 0 WebGL contexts while closed, emits aria-controls only when open, moves focus inside on open, restores focus on Escape or GlassPopoverClose, dismisses on outside click or focus-out, and portals cleanly inside GlassSheet/GlassDialog.',
  },
  {
    component: "GlassSelect / GlassSelectTrigger / GlassSelectContent",
    props:
      'GlassSelect: value · defaultValue · onValueChange · open · disabled · required · name · form · tone?: "dark" | "light" | "surface" · size?: "sm" | "default" | "lg" · staged?: boolean · GlassSelectTrigger: id · aria-invalid · glass · GlassSelectContent: backdrop · container · staged · GlassSelectItem: value · disabled · textValue',
    notes:
      'Accessible select-only combobox + portaled listbox with Map-backed option lookup, synchronous SSR display labels, >=44px mobile tap targets, ArrowUp/ArrowDown/Home/End/Enter/Space/Escape + typeahead nav, hidden form input, and staged mode for zero nested WebGL inside GlassSheet or GlassStage.',
  },
  {
    component: "GlassTooltip / GlassTooltipTrigger / GlassTooltipContent",
    props:
      'GlassTooltipProvider: delayDuration?: number · GlassTooltip: open · defaultOpen · onOpenChange · delayDuration?: number · GlassTooltipTrigger: asChild · GlassTooltipContent: tone?: "dark" | "light" | "surface" · side?: "top" | "right" | "bottom" | "left" · align?: "start" | "center" | "end" · sideOffset?: number · backdrop?: "auto" | "scene" | "capture"',
    notes:
      'WCAG 1.4.13 compliant (hoverable, dismissible via Escape, persistent on hover/focus). Composes existing child aria-describedby in asChild mode, ignores touch taps, uses 0 WebGL contexts while closed, and anchors via fixed viewport coordinates for 0.0px CLS.',
  },
  {
    component: "GlassFormDrawer (Starter Block)",
    props:
      'open · defaultOpen · onOpenChange · side?: GlassSheetSide · tone?: GlassSheetTone · title · description · badgeLabel · triggerLabel · trigger?: ReactNode · defaultValues?: Partial<GlassFormDrawerValues> · onSubmit?: (values: GlassFormDrawerValues) => void · container?: HTMLElement | null',
    notes:
      'Copy-paste registry:block composing GlassSheet, GlassInput, GlassTextarea, GlassLabel, GlassSelect, GlassSwitch, GlassButton, and GlassBadge. Inner form controls use staged mode so no nested WebGL contexts mount inside the drawer, and polite status announcements mount outside the sheet.',
  },
  {
    component: "GlassCommandPalette (Starter Block)",
    props:
      'open · defaultOpen · onOpenChange · commands?: GlassCommandItem[] · onSelect?: (command) => void · tone?: GlassDialogTone · title · description · searchLabel · searchPlaceholder · emptyMessage · triggerLabel · trigger?: ReactElement | null · enableHotkey?: boolean · closeOnSelect?: boolean · container?: HTMLElement | null',
    notes:
      'Keyboard-driven registry:block composing GlassDialog, GlassInput (staged), GlassBadge (staged), and GlassButton with ARIA combobox/listbox navigation, grouped case-insensitive filtering, empty-state reset, opt-in Cmd/Ctrl+K hotkey guard (ignores inputs/textareas/selects/contenteditable), and zero nested WebGL contexts.',
  },
  {
    component: "GlassSettingsShell (Starter Block)",
    props:
      'tone?: "dark" | "light" | "surface" · defaultSection?: "profile" | "appearance" | "notifications" | "security" · defaultValues?: Partial<GlassSettingsValues> · onSave?: (values) => void · onReset?: (values) => void · container?: HTMLElement | null',
    notes:
      'Multi-section registry:block composing GlassTabs, persistent GlassCard, staged GlassInput/GlassTextarea/GlassSelect/GlassSwitch/GlassBadge controls, and a sibling GlassButton footer bar with pure client-side state, cross-tab validation focus, >=44px mobile tap targets, 0.0px CLS tab switching, and zero nested WebGL contexts.',
  },
] as const

export default function DocsPage() {
  const waitlistEnabled = Boolean(process.env.WAITLIST_WEBHOOK_URL?.trim())
  const themeAndGlassCmd = `npx shadcn@latest add ${SITE_URL}/r/theme.json ${SITE_URL}/r/glass.json`
  const primitiveCount = GLASS_PRIMITIVE_ITEMS.length
  const jsonLd = serializeJsonLd(buildDocsJsonLd())

  return (
    <div className="min-h-dvh overflow-x-clip bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <header className="border-b border-white/10 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1080px] flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-6">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-sans text-[13px] font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Playground</span>
            </Link>
            <span className="font-sans text-[13px] font-semibold tracking-[0.16em] text-foreground">
              TWELVEUX DOCS
            </span>
          </div>
          <nav aria-label="Documentation links" className="flex flex-wrap items-center gap-4 font-sans text-[13px]">
            <a href="#quickstart" className="text-muted-foreground hover:text-foreground">
              Quickstart
            </a>
            <a href="#live-demo" className="text-muted-foreground hover:text-foreground">
              Theme Preview
            </a>
            <a href="#wave5-demo" className="text-muted-foreground hover:text-foreground">
              Wave 5 Blocks
            </a>
            <a href="#items" className="text-muted-foreground hover:text-foreground">
              Items ({REGISTRY_ITEMS.length})
            </a>
            <a href="#primitive-props" className="text-muted-foreground hover:text-foreground">
              Primitive Props
            </a>
            <a href="#glass-api" className="text-muted-foreground hover:text-foreground">
              Glass API
            </a>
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
        </div>
      </header>

      <main id="main-content" className="mx-auto flex max-w-[1080px] flex-col gap-10 px-4 py-10 md:px-6 md:py-12">
        <section className="space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
            Hosted shadcn/ui Registry · {REGISTRY_ITEMS.length} Free Items
          </p>
          <h1 className="font-sans text-[34px] font-medium leading-tight tracking-tight text-foreground md:text-[44px]">
            Install twelveux in any Tailwind v4 &amp; shadcn/ui app.
          </h1>
          <p className="max-w-2xl font-sans text-[15px] leading-relaxed text-muted-foreground">
            Every free primitive and core item installs directly from{" "}
            <code className="font-mono text-[13px] text-foreground">{SITE_URL}/r/</code> with zero
            config, or via the <code className="font-mono text-[13px] text-foreground">@twelveux</code>{" "}
            namespace in <code className="font-mono text-[13px] text-foreground">components.json</code>.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-[12px]">
            <a
              href={REGISTRY_INDEX_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/15 bg-card px-3 py-1.5 text-foreground hover:bg-white/10"
            >
              <span>registry.json</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/15 bg-card px-3 py-1.5 text-foreground hover:bg-white/10"
            >
              <span>GitHub source</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
            <a
              href={`${SITE_URL}/llms.txt`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/15 bg-card px-3 py-1.5 text-foreground hover:bg-white/10"
            >
              <span>llms.txt</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>

        <section id="quickstart" aria-labelledby="quickstart-heading" className="grid min-w-0 grid-cols-1 gap-6 rounded-[24px] border border-white/10 bg-card p-6 md:p-7">
          <div>
            <h2 id="quickstart-heading" className="font-sans text-[24px] font-medium text-foreground">
              Quickstart
            </h2>
            <p className="mt-1 font-sans text-[14px] leading-relaxed text-muted-foreground">
              Prerequisites: React 18/19, Tailwind CSS v4, and an initialized shadcn project (
              <code className="font-mono text-[12px] text-foreground">npx shadcn@latest init</code>).
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted-foreground">
              Option A · Zero-config direct URLs (recommended)
            </h3>

            <div className="grid gap-3">
              <div className="space-y-1.5">
                <p className="font-sans text-[13px] font-medium text-foreground">
                  All {primitiveCount} Free Glass Primitives{" "}
                  <span className="font-normal text-muted-foreground">
                    (auto-installs <code className="font-mono text-[12px]">glass</code>,{" "}
                    <code className="font-mono text-[12px]">@radix-ui/react-slot</code>,{" "}
                    <code className="font-mono text-[12px]">@radix-ui/react-dialog</code>,{" "}
                    <code className="font-mono text-[12px]">@radix-ui/react-tabs</code>,{" "}
                    <code className="font-mono text-[12px]">@radix-ui/react-label</code> &amp;{" "}
                    <code className="font-mono text-[12px]">lucide-react</code>)
                  </span>
                </p>
                <CopyCommand
                  command={ALL_PRIMITIVES_INSTALL_CMD}
                  label={`Copy all ${primitiveCount} glass primitives install command`}
                />
              </div>

              <div className="space-y-1.5">
                <p className="font-sans text-[13px] font-medium text-foreground">
                  Theme + Glass Core{" "}
                  <span className="font-normal text-muted-foreground">
                    (auto-installs <code className="font-mono text-[12px]">max</code> typeface)
                  </span>
                </p>
                <CopyCommand
                  command={themeAndGlassCmd}
                  label="Copy combined theme and glass install command"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                Individual items
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                {REGISTRY_ITEMS.map((item) => (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={`#item-${item.name}`}
                        className="font-sans text-[13px] font-medium text-foreground hover:text-primary hover:underline underline-offset-4"
                      >
                        {item.title}
                      </a>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {item.name}
                      </span>
                    </div>
                    <CopyCommand
                      command={item.installCommand}
                      label={`Copy ${item.title} install command`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted-foreground">
                Option B · Optional @twelveux namespace in components.json
              </h3>
              <CopySnippetButton
                snippet={NAMESPACE_CONFIG_SNIPPET}
                label="Copy components.json @twelveux namespace config"
                buttonText="Copy JSON"
                copiedText="Copied JSON"
              />
            </div>
            <p className="font-sans text-[13px] leading-relaxed text-muted-foreground">
              Add the <code className="font-mono text-[12px]">@twelveux</code> registry entry to your
              project&apos;s <code className="font-mono text-[12px]">components.json</code> to use short
              names like{" "}
              <code className="font-mono text-[12px]">npx shadcn@latest add @twelveux/glass-command-palette</code>{" "}
              or <code className="font-mono text-[12px]">npx shadcn@latest add @twelveux/glass-settings-shell</code>:
            </p>
            <pre className="overflow-x-auto rounded-xl border border-white/10 bg-background p-4 font-mono text-[12px] leading-relaxed text-foreground">
              <code>{NAMESPACE_CONFIG_SNIPPET}</code>
            </pre>
          </div>
        </section>

        <DocsThemePreviewShell />

        <section id="items" aria-labelledby="items-heading" className="grid min-w-0 grid-cols-1 gap-6">
          <div className="space-y-3">
            <div>
              <h2 id="items-heading" className="font-sans text-[24px] font-medium text-foreground">
                Registry Items ({REGISTRY_ITEMS.length})
              </h2>
              <p className="mt-1 font-sans text-[14px] leading-relaxed text-muted-foreground">
                Projects using a <code className="font-mono text-[12px]">src/</code> directory receive
                files under <code className="font-mono text-[12px]">src/components/ui/...</code> and{" "}
                <code className="font-mono text-[12px]">src/styles/...</code> automatically.
              </p>
            </div>
            <nav aria-label="Jump to registry item" className="flex flex-wrap gap-2">
              {REGISTRY_ITEMS.map((item) => (
                <a
                  key={item.name}
                  href={`#item-${item.name}`}
                  className="inline-flex min-h-8 items-center rounded-full border border-white/15 bg-card px-3 py-1 font-mono text-[12px] text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                >
                  {item.name}
                </a>
              ))}
            </nav>
          </div>

          <div className="grid gap-5">
            {REGISTRY_ITEMS.map((item) => (
              <article
                key={item.name}
                id={`item-${item.name}`}
                className="grid gap-4 rounded-[24px] border border-white/10 bg-card p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-sans text-[22px] font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                        {item.type}
                      </span>
                      {item.autoInstalls?.length ? (
                        <span className="rounded-full border border-[#a6e3a1]/30 bg-[#a6e3a1]/15 px-2.5 py-0.5 font-mono text-[11px] text-[#a6e3a1]">
                          Auto-installs {item.autoInstalls.join(", ")}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 font-sans text-[14px] leading-relaxed text-muted-foreground">
                      {item.summary}
                    </p>
                  </div>
                  <a
                    href={item.registryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[12px] text-primary hover:underline underline-offset-4"
                  >
                    <span>/r/{item.name}.json</span>
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div className="grid min-w-0 grid-cols-1 gap-2 lg:grid-cols-2">
                  <CopyCommand
                    command={item.installCommand}
                    label={`Copy ${item.title} direct install command`}
                  />
                  <CopyCommand
                    command={item.namespaceCommand}
                    label={`Copy ${item.title} @twelveux namespace command`}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                      Files installed ({item.installedTargets.length})
                    </p>
                    <ul
                      className={
                        item.installedTargets.length > 4
                          ? "grid gap-1 font-mono text-[11px] text-foreground/90 sm:grid-cols-2"
                          : "space-y-1 font-mono text-[12px] text-foreground/90"
                      }
                    >
                      {item.installedTargets.map((target) => (
                        <li key={target}>{target}</li>
                      ))}
                    </ul>
                    {item.category === "primitive" ? (
                      <p className="pt-1 font-sans text-[12px] leading-relaxed text-muted-foreground">
                        {PRIMITIVE_ITEM_NOTES[item.name as GlassPrimitiveName]}
                      </p>
                    ) : null}
                    {item.name === "glass-form-drawer" ? (
                      <p className="pt-1 font-sans text-[12px] leading-relaxed text-muted-foreground">
                        Automatically installs{" "}
                        <code className="font-mono text-[11px]">glass-sheet</code>,{" "}
                        <code className="font-mono text-[11px]">glass-input</code>,{" "}
                        <code className="font-mono text-[11px]">glass-select</code>,{" "}
                        <code className="font-mono text-[11px]">glass-switch</code>,{" "}
                        <code className="font-mono text-[11px]">glass-button</code>, and{" "}
                        <code className="font-mono text-[11px]">glass-badge</code> (plus{" "}
                        <code className="font-mono text-[11px]">glass</code>). Inner form fields
                        run in <code className="font-mono text-[11px]">staged</code> mode so the
                        drawer never nests WebGL contexts.
                      </p>
                    ) : null}
                    {item.name === "glass-command-palette" ? (
                      <p className="pt-1 font-sans text-[12px] leading-relaxed text-muted-foreground">
                        Automatically installs{" "}
                        <code className="font-mono text-[11px]">glass-dialog</code>,{" "}
                        <code className="font-mono text-[11px]">glass-input</code>,{" "}
                        <code className="font-mono text-[11px]">glass-badge</code>, and{" "}
                        <code className="font-mono text-[11px]">glass-button</code> (plus{" "}
                        <code className="font-mono text-[11px]">glass</code>). Uses{" "}
                        <code className="font-mono text-[11px]">staged</code> search &amp; badge
                        controls inside the dialog and an opt-in{" "}
                        <code className="font-mono text-[11px]">enableHotkey</code> prop for
                        input-safe <code className="font-mono text-[11px]">Cmd/Ctrl+K</code>.
                      </p>
                    ) : null}
                    {item.name === "glass-settings-shell" ? (
                      <p className="pt-1 font-sans text-[12px] leading-relaxed text-muted-foreground">
                        Automatically installs{" "}
                        <code className="font-mono text-[11px]">glass-card</code>,{" "}
                        <code className="font-mono text-[11px]">glass-tabs</code>,{" "}
                        <code className="font-mono text-[11px]">glass-input</code>,{" "}
                        <code className="font-mono text-[11px]">glass-select</code>,{" "}
                        <code className="font-mono text-[11px]">glass-switch</code>,{" "}
                        <code className="font-mono text-[11px]">glass-button</code>, and{" "}
                        <code className="font-mono text-[11px]">glass-badge</code> (plus{" "}
                        <code className="font-mono text-[11px]">glass</code>). Pure client-side
                        state across Profile, Appearance, Notifications, and Security with zero
                        nested WebGL contexts.
                      </p>
                    ) : null}
                    {item.name === "max" ? (
                      <p className="pt-1 font-sans text-[12px] leading-relaxed text-muted-foreground">
                        Includes {MAX_WEIGHTS.length} hosted WOFF weights (
                        {MAX_WEIGHTS.map((w) => w.weight).join(", ")}) in roman &amp; italic.
                      </p>
                    ) : null}
                    {item.name === "theme" ? (
                      <p className="pt-1 font-sans text-[12px] leading-relaxed text-muted-foreground">
                        Automatically installs <code className="font-mono text-[11px]">max</code>.
                        Sets phi type/spacing tokens and Catppuccin Latte/Mocha variables for
                        Tailwind CSS v4. Place the <code className="font-mono text-[11px]">@import</code>{" "}
                        at the top of <code className="font-mono text-[11px]">globals.css</code> right
                        after <code className="font-mono text-[11px]">@import &quot;tailwindcss&quot;;</code>.
                      </p>
                    ) : null}
                    {item.name === "og" ? (
                      <p className="pt-1 font-sans text-[12px] leading-relaxed text-muted-foreground">
                        Automatically installs <code className="font-mono text-[11px]">glass</code>.
                        Imports <code className="font-mono text-[11px]">./og.css</code> directly (works
                        in Next.js App Router &amp; Vite; in Pages Router import{" "}
                        <code className="font-mono text-[11px]">og.css</code> in{" "}
                        <code className="font-mono text-[11px]">_app.tsx</code>).
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                        Usage
                      </p>
                      <CopySnippetButton
                        snippet={item.usageSnippet}
                        label={`Copy ${item.title} usage snippet`}
                      />
                    </div>
                    <pre className="overflow-x-auto rounded-xl border border-white/10 bg-background p-3.5 font-mono text-[12px] leading-relaxed text-foreground">
                      <code>{item.usageSnippet}</code>
                    </pre>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          id="primitive-props"
          aria-labelledby="primitive-props-heading"
          className="grid min-w-0 grid-cols-1 gap-5 rounded-[24px] border border-white/10 bg-card p-6 md:p-7"
        >
          <div>
            <h2 id="primitive-props-heading" className="font-sans text-[24px] font-medium text-foreground">
              Glass Primitives Props &amp; Guidance
            </h2>
            <p className="mt-1 font-sans text-[14px] leading-relaxed text-muted-foreground">
              High-level ergonomic props for all {primitiveCount} free Glass primitives. Every
              primitive accepts optical shader overrides and falls back cleanly to frosted CSS when
              WebGL is unavailable or{" "}
              <code className="font-mono text-[12px]">forced-colors: active</code> is enabled.
            </p>
          </div>

          <div className="grid gap-4">
            {PRIMITIVE_PROPS_ROWS.map((row) => (
              <div
                key={row.component}
                className="grid gap-2 rounded-xl border border-white/10 bg-background/80 p-4"
              >
                <h3 className="font-sans text-[16px] font-semibold text-foreground">
                  {row.component}
                </h3>
                <p className="font-mono text-[12px] leading-relaxed text-primary">
                  {row.props}
                </p>
                <p className="font-sans text-[13px] leading-relaxed text-muted-foreground">
                  {row.notes}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="glass-api" aria-labelledby="glass-api-heading" className="grid min-w-0 grid-cols-1 gap-5 rounded-[24px] border border-white/10 bg-card p-6 md:p-7">
          <div>
            <h2 id="glass-api-heading" className="font-sans text-[24px] font-medium text-foreground">
              Glass Backdrop Contract &amp; Optical Presets
            </h2>
            <p className="mt-1 font-sans text-[14px] leading-relaxed text-muted-foreground">
              Glass and its primitives sample whatever sits behind them using one of two backdrop modes:
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-background/80 p-4">
              <p className="font-mono text-[12px] font-semibold text-primary">
                1. Fast scene cropping (recommended over photos)
              </p>
              <p className="mt-1.5 font-sans text-[13px] leading-relaxed text-muted-foreground">
                Add <code className="font-mono text-[12px] text-foreground">data-glass-over-scene</code>{" "}
                on a container and <code className="font-mono text-[12px] text-foreground">data-glass-scene</code>{" "}
                on its background <code className="font-mono text-[12px] text-foreground">&lt;img&gt;</code>{" "}
                (with <code className="font-mono text-[12px] text-foreground">crossOrigin=&quot;anonymous&quot;</code>{" "}
                for remote images).
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-background/80 p-4">
              <p className="font-mono text-[12px] font-semibold text-accent">
                2. DOM capture, non-nesting &amp; WebGL budget
              </p>
              <p className="mt-1.5 font-sans text-[13px] leading-relaxed text-muted-foreground">
                Add <code className="font-mono text-[12px] text-foreground">data-glass-capture</code> on
                a parent section to refract HTML/CSS via{" "}
                <code className="font-mono text-[12px] text-foreground">html-to-image</code>. Mark
                overlays or portal wrappers with{" "}
                <code className="font-mono text-[12px] text-foreground">data-glass-ignore</code> so
                DOM capture skips them. Avoid nesting{" "}
                <code className="font-mono text-[12px] text-foreground">&lt;Glass&gt;</code> inside{" "}
                <code className="font-mono text-[12px] text-foreground">&lt;Glass&gt;</code>. Browsers
                cap active WebGL contexts around 8–16 per tab; for dense controls, wrap them in{" "}
                <code className="font-mono text-[12px] text-foreground">&lt;GlassStage&gt;</code> and
                use <code className="font-mono text-[12px] text-foreground">data-glass-face</code> (or{" "}
                <code className="font-mono text-[12px] text-foreground">staged</code> on{" "}
                <code className="font-mono text-[12px] text-foreground">GlassBadge</code>,{" "}
                <code className="font-mono text-[12px] text-foreground">GlassInput</code>,{" "}
                <code className="font-mono text-[12px] text-foreground">GlassSelect</code>, or{" "}
                <code className="font-mono text-[12px] text-foreground">GlassSwitch</code>).
              </p>
            </div>
          </div>

          <div
            role="region"
            aria-label="Optical presets comparison table"
            tabIndex={0}
            className="overflow-x-auto rounded-xl border border-white/10 bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <table className="w-full min-w-[1440px] border-collapse text-left font-sans text-[13px]">
              <thead>
                <tr className="border-b border-white/10 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  <th scope="col" className="sticky left-0 z-10 bg-background px-3.5 py-3">
                    Prop
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Glass
                  </th>
                  {GLASS_PRIMITIVE_ITEMS.map((item) => (
                    <th key={item.name} scope="col" className="px-3 py-3">
                      {item.title.replace(" ", "")}
                    </th>
                  ))}
                  <th scope="col" className="px-3 py-3">
                    GlassText
                  </th>
                  <th scope="col" className="px-3.5 py-3">
                    Description
                  </th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(GLASS_DEFAULTS) as Array<keyof typeof GLASS_DEFAULTS>).map((key) => (
                  <tr key={key} className="border-b border-white/5 last:border-b-0">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-background px-3.5 py-2.5 font-mono text-[12px] font-medium text-foreground"
                    >
                      {key}
                    </th>
                    <td className="px-3 py-2.5 font-mono text-[12px] text-primary">
                      {GLASS_DEFAULTS[key]}
                    </td>
                    {GLASS_PRIMITIVE_ITEMS.map((item) => (
                      <td key={item.name} className="px-3 py-2.5 font-mono text-[12px] text-foreground">
                        {GLASS_PRIMITIVE_PRESETS[item.name][key]}
                      </td>
                    ))}
                    <td className="px-3 py-2.5 font-mono text-[12px] text-accent">
                      {GLASS_TEXT_DEFAULTS[key]}
                    </td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">
                      {PROP_DESCRIPTIONS[key]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <WaitlistSection waitlistEnabled={waitlistEnabled} compact />
      </main>
    </div>
  )
}
