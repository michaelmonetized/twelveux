import { renderTwelveuxOgImage } from "@/lib/og-image"

export const dynamic = "force-static"
export const alt = "twelveux Docs & Quickstart — 13 Free shadcn/ui Registry Items"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function DocsOpenGraphImage() {
  return renderTwelveuxOgImage({
    kicker: "DOCS & QUICKSTART · @TWELVEUX",
    title: "Install 13 Free Glass & Theme Items",
    description:
      "Copy direct URLs or @twelveux namespace commands, inspect live GlassInput, GlassSwitch, and GlassSheet demos, and tune optical shader presets for Tailwind CSS v4.",
    command: "npx shadcn@latest add @twelveux/glass-input @twelveux/glass-switch @twelveux/glass-sheet",
    badge: "DOCS",
    accent: "#94e2d5",
  })
}
