import { renderTwelveuxOgImage } from "@/lib/og-image"

export const dynamic = "force-static"
export const alt = "twelveux OG Chrome Showcase — Classic 2009–2012 UI Control Kit"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function OgShowcaseOpenGraphImage() {
  return renderTwelveuxOgImage({
    kicker: "OG CHROME SHOWCASE · 2009–2012 ARCHIVE",
    title: "twelve.ux Classic Chrome Kit",
    description:
      "Interactive beveled inputs, tactile sliders, calendars, tabs, and accordions from the original twelve.ux era — toggleable with live GlassStage refraction.",
    command: "npx shadcn@latest add https://twelveux.vercel.app/r/og.json",
    badge: "OG KIT",
    accent: "#f9e2af",
  })
}
