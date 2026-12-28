import { renderTwelveuxOgImage } from "@/lib/og-image"

export const dynamic = "force-static"
export const alt = "twelveux — Free shadcn/ui Registry (19 Items)"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function OpenGraphImage() {
  return renderTwelveuxOgImage({
    kicker: "HOSTED SHADCN/UI REGISTRY · 19 FREE ITEMS",
    title: "Liquid Glass Primitives, Blocks & Theme",
    description:
      "pen.dev WebGL liquid Glass, 12 drop-in primitives, 3 composed starter blocks (Command Palette, Settings Shell, Form Drawer), hosted Max typeface, Catppuccin phi theme, and OG / Glass Kit.",
    command: "npx shadcn@latest add https://twelveux.vercel.app/r/glass-command-palette.json",
    badge: "19 FREE ITEMS",
  })
}
