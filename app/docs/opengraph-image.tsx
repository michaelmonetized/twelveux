import { renderTwelveuxOgImage } from "@/lib/og-image"

export const dynamic = "force-static"
export const alt = "twelveux Docs & Quickstart — 17 Free shadcn/ui Registry Items"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function DocsOpenGraphImage() {
  return renderTwelveuxOgImage({
    kicker: "DOCS & QUICKSTART · @TWELVEUX",
    title: "Install 17 Free Glass & Block Items",
    description:
      "Copy direct URLs or @twelveux namespace commands, inspect live GlassPopover, GlassSelect, GlassTooltip, and GlassFormDrawer demos, and tune optical presets for Tailwind CSS v4.",
    command: "npx shadcn@latest add @twelveux/glass-popover @twelveux/glass-select @twelveux/glass-tooltip",
    badge: "DOCS",
    accent: "#94e2d5",
  })
}
