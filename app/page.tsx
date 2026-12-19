import type { Metadata } from "next"

import { buildHomeJsonLd, serializeJsonLd } from "@/lib/json-ld"

import { Playground } from "./playground"

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
}

export default function Home() {
  const waitlistEnabled = Boolean(process.env.WAITLIST_WEBHOOK_URL?.trim())
  const jsonLd = serializeJsonLd(buildHomeJsonLd())

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <Playground waitlistEnabled={waitlistEnabled} />
    </>
  )
}
