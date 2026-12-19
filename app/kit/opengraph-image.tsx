import { renderTwelveuxOgImage } from "@/lib/og-image"

export const dynamic = "force-static"
export const alt = "twelveux Glass Kit Showcase — Shared GlassStage WebGL Lens"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function KitOpenGraphImage() {
  return renderTwelveuxOgImage({
    kicker: "GLASS KIT SHOWCASE · SHARED WEBGL STAGE",
    title: "GlassStage Liquid Control Kit",
    description:
      "Render dozens of refractive UI controls inside one shared WebGL GlassStage context with live SDF geometry, chromatic bevels, and frosted CSS fallbacks.",
    command: "npx shadcn@latest add https://twelveux.vercel.app/r/og.json",
    badge: "GLASS KIT",
    accent: "#cba6f7",
  })
}
