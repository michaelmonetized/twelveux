import type { MetadataRoute } from "next"

import { SITE_URL } from "@/lib/registry-meta"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/docs`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/og`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/kit`, changeFrequency: "monthly", priority: 0.7 },
  ]
}
