# twelveux

A hosted shadcn/ui registry.

First component: **Glass**. The official pen.dev `glass.glsl`, with the glass circle settings as the default props.

Theme is Max + phi scale + Catppuccin, same as uncap.us and hms. Not New York. Not Inter.

```bash
npx shadcn add @twelveux/max
npx shadcn add @twelveux/theme
npx shadcn add @twelveux/glass
```

```tsx
import { Glass } from "@/components/ui/glass/glass"
import { GlassText } from "@/components/ui/glass/glass-text"
import { Button } from "@/components/ui/button"

<Glass className="size-80 rounded-full" />

<Glass className="rounded-full px-2">
  <nav>...</nav>
</Glass>

<Glass className="rounded-xl">
  <Button variant="ghost">Get started</Button>
</Glass>

<GlassText className="text-[24vw] font-semibold">
  GLASS
</GlassText>
```

Circle defaults: `ior=2`, `chromatic=0.13`, `edgeWidth=200`, `specPower=55.61`, `specIntensity=0.96`, `fresnelIntensity=1.2`, `blur=1.2`, `split=0.45`, `splitAngle=130`, `falloff=168`.

```bash
pnpm dev
pnpm test
pnpm registry:build
```
