import { renderTwelveuxOgImage } from "@/lib/og-image"

export const dynamic = "force-static"
export const alt = "twelveux — Free shadcn/ui Registry (17 Items)"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function OpenGraphImage() {
  return renderTwelveuxOgImage({
    kicker: "HOSTED SHADCN/UI REGISTRY · 17 FREE ITEMS",
    title: "Liquid Glass Primitives, Blocks & Theme",
    description:
      "pen.dev WebGL liquid Glass, 12 drop-in primitives (including Popover, Select, and Tooltip), GlassFormDrawer starter block, hosted Max typeface, Catppuccin phi theme, and OG / Glass Kit.",
    command: "npx shadcn@latest add https://twelveux.vercel.app/r/glass-form-drawer.json",
    badge: "17 FREE ITEMS",
  })
}
