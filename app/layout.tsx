import type { Metadata, Viewport } from "next"

import { SITE_URL } from "@/lib/registry-meta"

import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "twelveux — Free shadcn/ui Registry (Glass Primitives, Max, Theme, OG)",
    template: "%s | twelveux",
  },
  description:
    "Hosted shadcn/ui registry featuring pen.dev WebGL liquid Glass, 12 drop-in Glass primitives (Card, Nav, Button, Dialog, Tabs, Badge, Input, Switch, Sheet, Popover, Select, Tooltip), 3 composed starter blocks (GlassFormDrawer, GlassCommandPalette, GlassSettingsShell), Max typeface, Catppuccin phi theme, and OG / Glass Kit.",
  openGraph: {
    type: "website",
    siteName: "twelveux",
    title: "twelveux — Free shadcn/ui Registry",
    description:
      "Install 19 free shadcn/ui registry items: WebGL liquid Glass, 12 Glass primitives, GlassCommandPalette, GlassSettingsShell, GlassFormDrawer, Max typeface, Catppuccin phi theme, and OG / Glass Kit.",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "twelveux — Free shadcn/ui Registry",
    description:
      "Install 19 free shadcn/ui registry items: WebGL liquid Glass, 12 Glass primitives, GlassCommandPalette, GlassSettingsShell, GlassFormDrawer, Max typeface, Catppuccin phi theme, and OG / Glass Kit.",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:font-sans focus:text-[13px] focus:font-semibold focus:text-primary-foreground"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  )
}
