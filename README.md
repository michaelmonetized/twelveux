# twelveux

A hosted [shadcn/ui](https://ui.shadcn.com) registry with WebGL liquid **Glass**, the **Max** typeface, the **twelveux** Catppuccin phi theme, and the **OG / Glass Kit** control showcase.

- **Playground:** https://twelveux.vercel.app
- **Docs & API:** https://twelveux.vercel.app/docs
- **OG Chrome Showcase:** https://twelveux.vercel.app/og
- **Glass Kit Showcase:** https://twelveux.vercel.app/kit
- **Registry Index:** https://twelveux.vercel.app/r/registry.json

## Quickstart

Requires **Tailwind CSS v4** and an initialized shadcn/ui project (`npx shadcn@latest init`).

### Zero-config install (direct registry URLs)

```bash
npx shadcn@latest add https://twelveux.vercel.app/r/glass.json
npx shadcn@latest add https://twelveux.vercel.app/r/theme.json
npx shadcn@latest add https://twelveux.vercel.app/r/max.json
npx shadcn@latest add https://twelveux.vercel.app/r/og.json
```

> `theme` automatically installs `max`, and `og` automatically installs `glass`.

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
npx shadcn@latest add @twelveux/glass
npx shadcn@latest add @twelveux/theme
npx shadcn@latest add @twelveux/max
npx shadcn@latest add @twelveux/og
```

## Registry Items

| Item | Type | Installed files | Notes |
| --- | --- | --- | --- |
| `glass` | `registry:ui` | `components/ui/glass/*` | Official pen.dev `glass.glsl`, `Glass`, `GlassText`, and shared `GlassStage`. Installs `html-to-image`. |
| `theme` | `registry:theme` | `styles/twelveux-theme.css` (+ `styles/max.css`) | Phi type & spacing scale + Catppuccin Latte (light) & Mocha (dark) tokens for Tailwind CSS v4. |
| `max` | `registry:style` | `styles/max.css` | Max typeface via CORS-enabled hosted WOFF faces across 8 weights (`100`–`700` and `900`), roman & italic. |
| `og` | `registry:block` | `components/ui/og/mock.tsx`, `components/ui/og/og.css` | 2009–2012 twelve.ux chrome + live `GlassStage` kit showcase. Auto-installs `glass`. |

*(In projects using a `src/` directory, `shadcn add` places files under `src/components/ui/...` and `src/styles/...` automatically.)*

## Usage

### 1. Theme & Max CSS

Add the stylesheet import at the top of `app/globals.css` right after `@import "tailwindcss";`:

```css
@import "tailwindcss";
@import "../styles/twelveux-theme.css";
```

*(Or import `../styles/max.css` if you only installed `max`.)*

### 2. Glass & GlassText

```tsx
import { Glass } from "@/components/ui/glass/glass"
import { GlassText } from "@/components/ui/glass/glass-text"
import { Button } from "@/components/ui/button"

export function Example() {
  return (
    <section data-glass-capture className="relative p-10">
      <Glass className="size-80 rounded-full" />

      <Glass className="rounded-xl">
        <Button variant="ghost">Get started</Button>
      </Glass>

      <GlassText className="text-[20vw] font-black">
        GLASS
      </GlassText>
    </section>
  )
}
```

For fast photo refraction without DOM rasterization, put `data-glass-over-scene` on the container and `data-glass-scene` on its background `<img>` (with `crossOrigin="anonymous"` for remote URLs). For pages with many glass controls, wrap them in `<GlassStage>` from `@/components/ui/glass/glass-stage` and add `data-glass-face` to each surface.

Circle defaults (`GLASS_DEFAULTS`): `ior=2`, `chromatic=0.13`, `edgeWidth=200`, `specPower=55.61`, `specIntensity=0.96`, `fresnelIntensity=1.2`, `blur=1.2`, `split=0.45`, `splitAngle=130`, `falloff=168`.

### 3. OG & Glass Kit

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
