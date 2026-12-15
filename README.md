# twelveux

A hosted [shadcn/ui](https://ui.shadcn.com) registry with WebGL liquid **Glass**, 6 drop-in free glass primitives (**GlassCard**, **GlassNav**, **GlassButton**, **GlassDialog**, **GlassTabs**, **GlassBadge**), the **Max** typeface, the **twelveux** Catppuccin phi theme, and the **OG / Glass Kit** control showcase.

- **Playground:** https://twelveux.vercel.app
- **Docs & API:** https://twelveux.vercel.app/docs
- **OG Chrome Showcase:** https://twelveux.vercel.app/og
- **Glass Kit Showcase:** https://twelveux.vercel.app/kit
- **Registry Index:** https://twelveux.vercel.app/r/registry.json

## Quickstart

Requires **Tailwind CSS v4** and an initialized shadcn/ui project (`npx shadcn@latest init`).

### Zero-config install (direct registry URLs)

```bash
# Install all 6 free glass primitives (auto-installs glass)
npx shadcn@latest add \
  https://twelveux.vercel.app/r/glass-card.json \
  https://twelveux.vercel.app/r/glass-nav.json \
  https://twelveux.vercel.app/r/glass-button.json \
  https://twelveux.vercel.app/r/glass-dialog.json \
  https://twelveux.vercel.app/r/glass-tabs.json \
  https://twelveux.vercel.app/r/glass-badge.json

# Or install individual items
npx shadcn@latest add https://twelveux.vercel.app/r/glass-card.json
npx shadcn@latest add https://twelveux.vercel.app/r/glass-nav.json
npx shadcn@latest add https://twelveux.vercel.app/r/glass-button.json
npx shadcn@latest add https://twelveux.vercel.app/r/glass-dialog.json
npx shadcn@latest add https://twelveux.vercel.app/r/glass-tabs.json
npx shadcn@latest add https://twelveux.vercel.app/r/glass-badge.json
npx shadcn@latest add https://twelveux.vercel.app/r/glass.json
npx shadcn@latest add https://twelveux.vercel.app/r/theme.json
npx shadcn@latest add https://twelveux.vercel.app/r/max.json
npx shadcn@latest add https://twelveux.vercel.app/r/og.json
```

> All 6 glass primitives and `og` automatically install `glass`, and `theme` automatically installs `max`. Existing `glass` users upgrading to `glass-dialog` should pass `--overwrite` so `components/ui/glass/capture.ts` receives `[data-glass-ignore]` portal support.

### Optional `@twelveux` namespace

Add `@twelveux` to your project's `components.json`:

```json
{
  "registries": {
    "@twelveux": "https://twelveux.vercel.app/r/{name}.json"
  }
}
```

Then install by short name:

```bash
npx shadcn@latest add \
  @twelveux/glass-card \
  @twelveux/glass-nav \
  @twelveux/glass-button \
  @twelveux/glass-dialog \
  @twelveux/glass-tabs \
  @twelveux/glass-badge
npx shadcn@latest add @twelveux/glass
npx shadcn@latest add @twelveux/theme
npx shadcn@latest add @twelveux/max
npx shadcn@latest add @twelveux/og
```

## Registry Items

| Item | Type | Installed files | Notes |
| --- | --- | --- | --- |
| `glass-card` | `registry:ui` | `components/ui/glass-card.tsx` | Composable liquid glass card with 4 tones (`dark`, `light`, `surface`, `clear`) & shadcn-style slots. Auto-installs `glass`. |
| `glass-nav` | `registry:ui` | `components/ui/glass-nav.tsx` | Floating/sticky refractive pill nav bar with semantic `<nav>`, `aria-current`, and `asChild` links. Auto-installs `glass` + `@radix-ui/react-slot`. |
| `glass-button` | `registry:ui` | `components/ui/glass-button.tsx` | Refractive button with 4 variants, 4 sizes, live SDF `radius`, unclipped focus ring, and `asChild`. Auto-installs `glass` + `@radix-ui/react-slot`. |
| `glass-dialog` | `registry:ui` | `components/ui/glass-dialog.tsx` | Accessible Radix Dialog modal with automatic portal scene/DOM backdrop resolution, 0 WebGL contexts while closed, and pinned close control. Auto-installs `glass` + `@radix-ui/react-dialog` + `lucide-react`. |
| `glass-tabs` | `registry:ui` | `components/ui/glass-tabs.tsx` | Accessible Radix Tabs with 1 shared WebGL pill bar, WCAG AA active pills, horizontal/vertical orientations, and optional `glass` panels. Auto-installs `glass` + `@radix-ui/react-tabs`. |
| `glass-badge` | `registry:ui` | `components/ui/glass-badge.tsx` | Interactive status pill & dismissible chip with 6 WCAG AA variants, optional pulse dot, `asChild`, and zero-context `staged` mode for `GlassStage`. Auto-installs `glass` + `@radix-ui/react-slot` + `lucide-react`. |
| `glass` | `registry:ui` | `components/ui/glass/*` | Official pen.dev `glass.glsl`, `Glass`, `GlassText`, and shared `GlassStage`. Installs `html-to-image`. |
| `theme` | `registry:theme` | `styles/twelveux-theme.css` (+ `styles/max.css`) | Phi type & spacing scale + Catppuccin Latte (light) & Mocha (dark) tokens for Tailwind CSS v4. |
| `max` | `registry:style` | `styles/max.css` | Max typeface via CORS-enabled hosted WOFF faces across 8 weights (`100`–`700` and `900`), roman & italic. |
| `og` | `registry:block` | `components/ui/og/mock.tsx`, `components/ui/og/og.css` | 2009–2012 twelve.ux chrome + live `GlassStage` kit showcase. Auto-installs `glass`. |

*(In projects using a `src/` directory, `shadcn add` places files under `src/components/ui/...` and `src/styles/...` automatically.)*

## Usage

### 1. Glass Primitives

Always place Glass primitives inside either a `data-glass-over-scene` container (fast photo cropping over an `<img data-glass-scene />`) or a `data-glass-capture` container (DOM capture via `html-to-image`). Avoid nesting `<Glass>` inside another `<Glass>` surface.

```tsx
import Link from "next/link"
import { GlassBadge } from "@/components/ui/glass-badge"
import { GlassButton } from "@/components/ui/glass-button"
import {
  GlassCard,
  GlassCardDescription,
  GlassCardFooter,
  GlassCardHeader,
  GlassCardTitle,
} from "@/components/ui/glass-card"
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogHeader,
  GlassDialogTitle,
  GlassDialogTrigger,
} from "@/components/ui/glass-dialog"
import {
  GlassNav,
  GlassNavBrand,
  GlassNavLink,
  GlassNavLinks,
} from "@/components/ui/glass-nav"
import {
  GlassTabs,
  GlassTabsContent,
  GlassTabsList,
  GlassTabsTrigger,
} from "@/components/ui/glass-tabs"

export function Hero() {
  return (
    <section data-glass-over-scene className="relative overflow-hidden p-8">
      <img
        data-glass-scene
        src="/scene.jpg"
        alt=""
        className="absolute inset-0 size-full object-cover"
      />
      <div className="relative flex flex-col gap-6">
        <GlassNav aria-label="Site navigation">
          <GlassNavBrand>twelveux</GlassNavBrand>
          <GlassNavLinks>
            <GlassNavLink href="/" active>Home</GlassNavLink>
            <GlassNavLink asChild>
              <Link href="/docs">Docs</Link>
            </GlassNavLink>
          </GlassNavLinks>
        </GlassNav>

        <GlassTabs defaultValue="overview" tone="dark">
          <GlassTabsList aria-label="Hero views">
            <GlassTabsTrigger value="overview">Overview</GlassTabsTrigger>
            <GlassTabsTrigger value="tokens">Tokens</GlassTabsTrigger>
          </GlassTabsList>
          <GlassTabsContent value="overview">
            <GlassCard tone="dark" interactive className="max-w-md">
              <GlassCardHeader>
                <GlassCardTitle as="h2">Liquid Glass Primitives</GlassCardTitle>
                <GlassCardDescription>
                  Tuned optics and contrast-safe scrims over any backdrop.
                </GlassCardDescription>
              </GlassCardHeader>
              <GlassCardFooter>
                <Link href="/docs">Read docs</Link>
              </GlassCardFooter>
            </GlassCard>
          </GlassTabsContent>
        </GlassTabs>

        <div className="flex flex-wrap items-center gap-3">
          <GlassBadge variant="success" dot pulse>
            10 Free Registry Items
          </GlassBadge>
          <GlassDialog>
            <GlassDialogTrigger asChild>
              <GlassButton variant="primary" radius="full" size="lg">
                Open GlassDialog
              </GlassButton>
            </GlassDialogTrigger>
            <GlassDialogContent tone="dark">
              <GlassDialogHeader>
                <GlassDialogTitle>Refractive Modal</GlassDialogTitle>
                <GlassDialogDescription>
                  Consumes zero WebGL contexts while closed and traps focus while open.
                </GlassDialogDescription>
              </GlassDialogHeader>
              <GlassDialogFooter>
                <GlassDialogClose asChild>
                  <button type="button" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900">
                    Close
                  </button>
                </GlassDialogClose>
              </GlassDialogFooter>
            </GlassDialogContent>
          </GlassDialog>
        </div>
      </div>
    </section>
  )
}
```

### 2. Theme & Max CSS

Add the stylesheet import at the top of `app/globals.css` right after `@import "tailwindcss";`:

```css
@import "tailwindcss";
@import "../styles/twelveux-theme.css";
```

*(Or import `../styles/max.css` if you only installed `max`.)*

### 3. Raw Glass & GlassText

```tsx
import { Glass } from "@/components/ui/glass/glass"
import { GlassText } from "@/components/ui/glass/glass-text"

export function Example() {
  return (
    <section data-glass-capture className="relative p-10">
      <Glass className="size-80 rounded-full" />
      <GlassText className="text-[20vw] font-black">GLASS</GlassText>
    </section>
  )
}
```

For pages with many glass controls in one viewport (browsers cap WebGL contexts around 8–16 per tab), wrap them in `<GlassStage>` from `@/components/ui/glass/glass-stage` and add `data-glass-face` to each surface (or pass `staged` on `<GlassBadge>`).

### 4. OG & Glass Kit

```tsx
import { OgMock, GlassKitMock } from "@/components/ui/og/mock"

export function Showcase() {
  return <OgMock />
}
```

## Upcoming Pro & Team Packs

The core registry above is free and live now. Expanded shader and team packs are planned — no checkout or live billing is enabled. Watch [GitHub Releases](https://github.com/michaelmonetized/twelveux/releases) for launch notifications.

## Local Development

```bash
pnpm install
pnpm dev            # Run local playground & docs
pnpm registry:build # Rebuild public/r/*.json from registry.json
pnpm test           # Run Vitest unit & registry parity tests
pnpm lint           # Run ESLint
pnpm build          # Production Next.js build
```
