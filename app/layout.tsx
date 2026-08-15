import type { Metadata } from "next"

import "./globals.css"

export const metadata: Metadata = {
  title: "twelveux",
  description: "A shadcn/ui registry. First component: Glass.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  )
}
