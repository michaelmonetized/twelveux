import { renderTwelveuxOgImage } from "@/lib/og-image"

export const dynamic = "force-static"
export const alt = "twelveux Docs & Quickstart — 19 Free shadcn/ui Registry Items"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function DocsOpenGraphImage() {
  return renderTwelveuxOgImage({
    kicker: "DOCS & QUICKSTART · @TWELVEUX",
    title: "Install 19 Free Glass & Block Items",
    description:
      "Copy direct URLs or @twelveux namespace commands, preview Catppuccin Mocha/Latte surfaces, and try GlassCommandPalette, GlassSettingsShell, and GlassFormDrawer live.",
    command: "npx shadcn@latest add @twelveux/glass-command-palette @twelveux/glass-settings-shell",
    badge: "DOCS",
    accent: "#94e2d5",
  })
}
