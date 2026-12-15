# twelveux

A hosted [shadcn/ui](https://ui.shadcn.com) registry with WebGL liquid **Glass**, drop-in **GlassCard**, **GlassNav**, and **GlassButton** primitives, the **Max** typeface, the **twelveux** Catppuccin phi theme, and the **OG / Glass Kit** control showcase.

- **Playground:** https://twelveux.vercel.app
- **Docs & API:** https://twelveux.vercel.app/docs
- **OG Chrome Showcase:** https://twelveux.vercel.app/og
- **Glass Kit Showcase:** https://twelveux.vercel.app/kit
- **Registry Index:** https://twelveux.vercel.app/r/registry.json

## Quickstart

Requires **Tailwind CSS v4** and an initialized shadcn/ui project (`npx shadcn@latest init`).

### Zero-config install (direct registry URLs)

```bash
# Install all 3 free glass primitives (auto-installs glass)
npx shadcn@latest add \
  https://twelveux.vercel.app/r/glass-card.json \
  https://twelveux.vercel.app/r/glass-nav.json \
  https://twelveux.vercel.app/r/glass-button.json

# Or install individual items
npx shadcn@latest add https://twelveux.vercel.app/r/glass-card.json
npx shadcn@latest add https://twelveux.vercel.app/r/glass-nav.json
npx shadcn@latest add https://twelveux.vercel.app/r/glass-button.json
npx shadcn@latest add https://twelveux.vercel.app/r/glass.json
npx shadcn@latest add https://twelveux.vercel.app/r/theme.json
npx shadcn@latest add https://twelveux.vercel.app/r/max.json
npx shadcn@latest add https://twelveux.vercel.app/r/og.json
```

> `glass-card`, `glass-nav`, `glass-button`, and `og` automatically install `glass`, and `theme` automatically installs `max`.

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
npx shadcn@latest add @twelveux/glass-card @twelveux/glass-nav @twelveux/glass-button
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
| `glass` | `registry:ui` | `components/ui/glass/*` | Official pen.dev `glass.glsl`, `Glass`, `GlassText`, and shared `GlassStage`. Installs `html-to-image`. |
| `theme` | `registry:theme` | `styles/twelveux-theme.css` (+ `styles/max.css`) | Phi type & spacing scale + Catppuccin Latte (light) & Mocha (dark) tokens for Tailwind CSS v4. |
| `max` | `registry:style` | `styles/max.css` | Max typeface via CORS-enabled hosted WOFF faces across 8 weights (`100`–`700` and `900`), roman & italic. |
| `og` | `registry:block` | `components/ui/og/mock.tsx`, `components/ui/og/og.css` | 2009–2012 twelve.ux chrome + live `GlassStage` kit showcase. Auto-installs `glass`. |

*(In projects using a `src/` directory, `shadcn add` places files under `src/components/ui/...` and `src/styles/...` automatically.)*

## Usage

### 1. GlassCard, GlassNav & GlassButton

Always place Glass primitives inside either a `data-glass-over-scene` container (fast photo cropping over an `<img data-glass-scene />`) or a `data-glass-capture` container (DOM capture via `html-to-image`). Avoid nesting `<Glass>` inside another `<Glass>` surface.

```tsx
import Link from "next/link"
import {
  GlassCard,
  GlassCardHeader,
  GlassCardTitle,
  GlassCardDescription,
  GlassCardFooter,
} from "@/components/ui/glass-card"
import {
  GlassNav,
  GlassNavBrand,
  GlassNavLinks,
  GlassNavLink,
} from "@/components/ui/glass-nav"
import { GlassButton } from "@/components/ui/glass-button"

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

        <GlassCard tone="dark" interactive className="max-w-md">
          <GlassCardHeader>
            <GlassCardTitle as="h2">Liquid Glass Card</GlassCardTitle>
            <GlassCardDescription>
              Tuned optics and contrast-safe scrims over any backdrop.
            </GlassCardDescription>
          </GlassCardHeader>
          <GlassCardFooter>
            <Link href="/docs">Read docs</Link>
          </GlassCardFooter>
        </GlassCard>

        <GlassButton variant="primary" radius="full" size="lg" asChild>
          <Link href="/docs">Get started</Link>
        </GlassButton>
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

For pages with many glass controls in one viewport (browsers cap WebGL contexts around 8–16 per tab), wrap them in `<GlassStage>` from `@/components/ui/glass/glass-stage` and add `data-glass-face` to each surface.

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
