import { REGISTRY_INDEX_URL, REPO_URL, SITE_URL } from "@/lib/registry-meta"

const ESCAPE_LOOKUP: Record<string, string> = {
  "<": "\\u003c",
  ">": "\\u003e",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  const json = JSON.stringify(data)
  if (typeof json !== "string") {
    throw new TypeError("JSON-LD payload must serialize to a JSON string.")
  }
  return json.replace(/[<>&\u2028\u2029]/g, (char) => ESCAPE_LOOKUP[char] ?? char)
}

const AUTHOR = {
  "@type": "Person",
  name: "Michael C. Hurley",
} as const

export function buildHomeJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "twelveux",
        url: SITE_URL,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Web",
        isAccessibleForFree: true,
        description:
          "Interactive WebGL liquid glass playground and free hosted shadcn/ui registry featuring 12 drop-in Glass primitives, 3 composed starter blocks (GlassFormDrawer, GlassCommandPalette, GlassSettingsShell), Glass core, Max typeface, Catppuccin phi theme, and OG / Glass Kit.",
        author: AUTHOR,
      },
      {
        "@type": "SoftwareSourceCode",
        name: "twelveux shadcn/ui Registry",
        url: SITE_URL,
        codeRepository: REPO_URL,
        programmingLanguage: ["TypeScript", "GLSL", "CSS"],
        isAccessibleForFree: true,
        author: AUTHOR,
        mainEntityOfPage: REGISTRY_INDEX_URL,
      },
    ],
  }
}

export function buildDocsJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareSourceCode",
        name: "twelveux Registry Documentation",
        url: `${SITE_URL}/docs`,
        codeRepository: REPO_URL,
        programmingLanguage: ["TypeScript", "GLSL", "CSS"],
        isAccessibleForFree: true,
        author: AUTHOR,
        description:
          "Installation guide, interactive Catppuccin Mocha/Latte theme preview, props reference, optical shader presets, and live demos for all 19 free twelveux shadcn/ui registry items.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "twelveux",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Docs & Quickstart",
            item: `${SITE_URL}/docs`,
          },
        ],
      },
    ],
  }
}
