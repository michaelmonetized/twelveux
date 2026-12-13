import type { Metadata } from "next"

import { Playground } from "./playground"

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
}

export default function Home() {
  const waitlistEnabled = Boolean(process.env.WAITLIST_WEBHOOK_URL?.trim())
  return <Playground waitlistEnabled={waitlistEnabled} />
}
