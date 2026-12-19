import { renderTwelveuxOgImage } from "@/lib/og-image"

export const dynamic = "force-static"
export const alt = "twelveux — Free shadcn/ui Registry (13 Items)"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function OpenGraphImage() {
  return renderTwelveuxOgImage({
    kicker: "HOSTED SHADCN/UI REGISTRY · 13 FREE ITEMS",
    title: "Liquid Glass Primitives, Max & Theme",
    description:
      "pen.dev WebGL liquid Glass, 9 drop-in primitives (Card, Nav, Button, Dialog, Tabs, Badge, Input, Switch, Sheet), hosted Max typeface, Catppuccin phi theme, and OG / Glass Kit.",
    command: "npx shadcn@latest add https://twelveux.vercel.app/r/glass.json",
    badge: "13 FREE ITEMS",
  })
}
