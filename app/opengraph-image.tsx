import { ImageResponse } from "next/og"

export const alt = "twelveux — Free shadcn/ui Registry"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function OpenGraphImage() {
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
            "radial-gradient(circle at 20% 20%, #3b1757 0%, #1e1e2e 55%, #11111b 100%)",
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
            color: "#89b4fa",
          }}
        >
          <span>TWELVEUX</span>
          <span>HOSTED SHADCN/UI REGISTRY</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05, color: "#ffffff" }}>
            Glass Primitives, Max &amp; Theme
          </div>
          <div style={{ fontSize: 28, color: "#a6adc8", maxWidth: 960 }}>
            pen.dev WebGL liquid Glass, 6 drop-in primitives (Card, Nav, Button, Dialog, Tabs, Badge), hosted Max typeface, Catppuccin phi theme, and OG chrome — installable in one command.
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
            background: "rgba(17,17,27,0.7)",
            fontSize: 22,
            color: "#94e2d5",
          }}
        >
          <span>npx shadcn@latest add https://twelveux.vercel.app/r/glass.json</span>
          <span style={{ color: "#a6e3a1" }}>FREE</span>
        </div>
      </div>
    ),
    { ...size }
  )
}
