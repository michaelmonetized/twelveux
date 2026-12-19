import { ImageResponse } from "next/og"

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const

export const OG_IMAGE_CACHE_CONTROL =
  "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800"

export type OgCardOptions = {
  kicker: string
  title: string
  description: string
  command: string
  badge: string
  accent?: string
}

export function renderTwelveuxOgImage({
  kicker,
  title,
  description,
  command,
  badge,
  accent = "#89b4fa",
}: OgCardOptions) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background:
            "radial-gradient(circle at 18% 18%, #3b1757 0%, #1e1e2e 52%, #11111b 100%)",
          color: "#cdd6f4",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            letterSpacing: "0.18em",
            color: accent,
          }}
        >
          <span>TWELVEUX</span>
          <span>{kicker}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 66,
              fontWeight: 700,
              lineHeight: 1.06,
              color: "#ffffff",
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: 27, lineHeight: 1.38, color: "#a6adc8", maxWidth: 1020 }}>
            {description}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 26px",
            borderRadius: 16,
            border: "1px solid rgba(255,255,255,0.18)",
            background: "rgba(17,17,27,0.72)",
            fontSize: 21,
            color: "#94e2d5",
          }}
        >
          <span>{command}</span>
          <span style={{ color: "#a6e3a1", fontWeight: 700 }}>{badge}</span>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      headers: {
        "Cache-Control": OG_IMAGE_CACHE_CONTROL,
        "X-Content-Type-Options": "nosniff",
      },
    }
  )
}
