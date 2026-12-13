import type { Metadata } from "next"

import { ShowcaseBar } from "@/components/showcase-bar"
import { SITE_URL } from "@/lib/registry-meta"
import { GlassKitMock } from "@/registry/twelveux/kit/mock"

export const metadata: Metadata = {
  title: "Glass Kit Showcase",
  description:
    "Live GlassStage shared WebGL showcase rendering the twelve.ux control kit as liquid refractive glass surfaces.",
  alternates: {
    canonical: "/kit",
  },
  openGraph: {
    title: "Glass Kit Showcase | twelveux",
    description:
      "Live GlassStage shared WebGL showcase rendering the twelve.ux control kit as refractive glass.",
    url: `${SITE_URL}/kit`,
  },
}

export default function KitPage() {
  return (
    <>
      <ShowcaseBar variant="glass" />
      <GlassKitMock
        mainId="main-content"
        homeHref="/"
        ogHref="/og"
        kitHref="/kit"
        waitlistHref="/#waitlist"
        heading="twelve.ux Glass Kit Showcase"
      />
    </>
  )
}
