import type { Metadata } from "next"

import { ShowcaseBar } from "@/components/showcase-bar"
import { SITE_URL } from "@/lib/registry-meta"
import { OgMock } from "@/registry/twelveux/og/mock"

export const metadata: Metadata = {
  title: "OG Chrome Showcase",
  description:
    "Interactive 2009–2012 twelve.ux chrome control kit — beveled inputs, sliders, calendars, tabs, and accordions installable via shadcn add.",
  alternates: {
    canonical: "/og",
  },
  openGraph: {
    title: "OG Chrome Showcase | twelveux",
    description:
      "Interactive 2009–2012 twelve.ux chrome control kit installable via shadcn add.",
    url: `${SITE_URL}/og`,
  },
}

export default function OgPage() {
  return (
    <>
      <ShowcaseBar variant="og" />
      <OgMock
        mainId="main-content"
        homeHref="/"
        ogHref="/og"
        kitHref="/kit"
        waitlistHref="/#waitlist"
        heading="twelve.ux OG Chrome Showcase"
      />
    </>
  )
}
