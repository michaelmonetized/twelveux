import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ExternalLink } from "lucide-react"

import { CopyCommand } from "@/components/copy-command"
import { WaitlistSection } from "@/components/waitlist-section"
import {
  MAX_WEIGHTS,
  NAMESPACE_CONFIG_SNIPPET,
  REGISTRY_INDEX_URL,
  REGISTRY_ITEMS,
  REPO_URL,
  SITE_URL,
} from "@/lib/registry-meta"
import { GLASS_DEFAULTS, GLASS_TEXT_DEFAULTS } from "@/registry/twelveux/glass/defaults"

export const metadata: Metadata = {
  title: "Docs & Quickstart",
  description:
    "Install twelveux shadcn/ui registry items (Glass, Max typeface, Catppuccin phi theme, and OG / Glass Kit) via direct live URLs or @twelveux namespace.",
  alternates: {
    canonical: "/docs",
  },
  openGraph: {
    title: "Docs & Quickstart | twelveux",
    description:
      "Install twelveux shadcn/ui registry items via direct live URLs or @twelveux namespace.",
    url: `${SITE_URL}/docs`,
  },
}

const PROP_DESCRIPTIONS: Record<keyof typeof GLASS_DEFAULTS, string> = {
  ior: "Index of refraction (1.0 – 2.0).",
  chromatic: "Chromatic aberration dispersion across R/G/B channels (0 – 0.2).",
  edgeWidth: "Bevel/refraction rim width in pixels (1 – 200).",
  specPower: "Specular highlight sharpness exponent (1 – 128).",
  specIntensity: "Specular highlight brightness multiplier (0 – 2).",
  fresnelIntensity: "Grazing-angle Fresnel rim glow multiplier (0 – 2).",
  blur: "Golden-angle spiral lens blur radius (0 – 5).",
  split: "Channel split ratio relative to blur radius (0 – 1).",
  splitAngle: "Angle of chromatic split in degrees (0 – 360).",
  falloff: "Distance in pixels over which rim blur & split fade (0 – 300).",
}

export default function DocsPage() {
  const waitlistEnabled = Boolean(process.env.WAITLIST_WEBHOOK_URL?.trim())
  const allInOneCmd = `npx shadcn@latest add ${SITE_URL}/r/theme.json ${SITE_URL}/r/glass.json`

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-white/10 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1080px] flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-6">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-sans text-[13px] font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Playground</span>
            </Link>
            <span className="font-sans text-[13px] font-semibold tracking-[0.16em] text-foreground">
              TWELVEUX DOCS
            </span>
          </div>
          <nav aria-label="Documentation links" className="flex flex-wrap items-center gap-4 font-sans text-[13px]">
            <a href="#quickstart" className="text-muted-foreground hover:text-foreground">
              Quickstart
            </a>
            <a href="#items" className="text-muted-foreground hover:text-foreground">
              Items
            </a>
            <a href="#glass-api" className="text-muted-foreground hover:text-foreground">
              Glass API
            </a>
            <Link href="/og" className="text-muted-foreground hover:text-foreground">
              OG
            </Link>
            <Link href="/kit" className="text-muted-foreground hover:text-foreground">
              Glass Kit
            </Link>
            <a href="#waitlist" className="text-primary hover:underline underline-offset-4">
              Notify
            </a>
          </nav>
        </div>
      </header>

      <main id="main-content" className="mx-auto flex max-w-[1080px] flex-col gap-10 px-4 py-10 md:px-6 md:py-12">
        <section className="space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
            Hosted shadcn/ui Registry
          </p>
          <h1 className="font-sans text-[34px] font-medium leading-tight tracking-tight text-foreground md:text-[44px]">
            Install twelveux in any Tailwind v4 &amp; shadcn/ui app.
          </h1>
          <p className="max-w-2xl font-sans text-[15px] leading-relaxed text-muted-foreground">
            Every free item in the registry installs directly from{" "}
            <code className="font-mono text-[13px] text-foreground">{SITE_URL}/r/</code> with zero
            config, or via the <code className="font-mono text-[13px] text-foreground">@twelveux</code>{" "}
            namespace in <code className="font-mono text-[13px] text-foreground">components.json</code>.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-[12px]">
            <a
              href={REGISTRY_INDEX_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-card px-3 py-1.5 text-foreground hover:bg-white/10"
            >
              <span>registry.json</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-card px-3 py-1.5 text-foreground hover:bg-white/10"
            >
              <span>GitHub source</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>

        <section id="quickstart" aria-labelledby="quickstart-heading" className="grid gap-5 rounded-[24px] border border-white/10 bg-card p-6 md:p-7">
          <div>
            <h2 id="quickstart-heading" className="font-sans text-[24px] font-medium text-foreground">
              Quickstart
            </h2>
            <p className="mt-1 font-sans text-[14px] leading-relaxed text-muted-foreground">
              Prerequisites: React 18/19, Tailwind CSS v4, and an initialized shadcn project (
              <code className="font-mono text-[12px] text-foreground">npx shadcn@latest init</code>).
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted-foreground">
              Option A · Zero-config direct URLs (recommended)
            </h3>
            <p className="font-sans text-[13px] leading-relaxed text-muted-foreground">
              Install both the theme (which automatically pulls <code className="font-mono text-[12px]">max</code>) and{" "}
              <code className="font-mono text-[12px]">glass</code> in one command:
            </p>
            <CopyCommand command={allInOneCmd} label="Copy combined theme and glass install command" />
            <p className="font-sans text-[13px] leading-relaxed text-muted-foreground">
              Or install any individual item:
            </p>
            <div className="grid gap-2.5">
              {REGISTRY_ITEMS.map((item) => (
                <CopyCommand
                  key={item.name}
                  command={item.installCommand}
                  label={`Copy ${item.title} install command`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-white/10 pt-5">
            <h3 className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted-foreground">
              Option B · Optional @twelveux namespace in components.json
            </h3>
            <p className="font-sans text-[13px] leading-relaxed text-muted-foreground">
              Add the <code className="font-mono text-[12px]">@twelveux</code> registry entry to your
              project&apos;s <code className="font-mono text-[12px]">components.json</code> to use short
              names like <code className="font-mono text-[12px]">npx shadcn@latest add @twelveux/glass</code>:
            </p>
            <pre className="overflow-x-auto rounded-xl border border-white/10 bg-background p-4 font-mono text-[12px] leading-relaxed text-foreground">
              <code>{NAMESPACE_CONFIG_SNIPPET}</code>
            </pre>
          </div>
        </section>

        <section id="items" aria-labelledby="items-heading" className="grid gap-6">
          <div>
            <h2 id="items-heading" className="font-sans text-[24px] font-medium text-foreground">
              Registry Items
            </h2>
            <p className="mt-1 font-sans text-[14px] leading-relaxed text-muted-foreground">
              Projects using a <code className="font-mono text-[12px]">src/</code> directory receive
              files under <code className="font-mono text-[12px]">src/components/ui/...</code> and{" "}
              <code className="font-mono text-[12px]">src/styles/...</code> automatically.
            </p>
          </div>

          <div className="grid gap-5">
            {REGISTRY_ITEMS.map((item) => (
              <article
                key={item.name}
                id={`item-${item.name}`}
                className="grid gap-4 rounded-[24px] border border-white/10 bg-card p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-sans text-[22px] font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                        {item.type}
                      </span>
                    </div>
                    <p className="mt-1 font-sans text-[14px] leading-relaxed text-muted-foreground">
                      {item.summary}
                    </p>
                  </div>
                  <a
                    href={item.registryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[12px] text-primary hover:underline underline-offset-4"
                  >
                    <span>/r/{item.name}.json</span>
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                </div>

                <CopyCommand
                  command={item.installCommand}
                  label={`Copy ${item.title} install command`}
                />

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                      Files installed
                    </p>
                    <ul className="space-y-1 font-mono text-[12px] text-foreground/90">
                      {item.installedTargets.map((target) => (
                        <li key={target}>{target}</li>
                      ))}
                    </ul>
                    {item.name === "max" ? (
                      <p className="pt-1 font-sans text-[12px] leading-relaxed text-muted-foreground">
                        Includes {MAX_WEIGHTS.length} hosted WOFF weights (
                        {MAX_WEIGHTS.map((w) => w.weight).join(", ")}) in roman &amp; italic.
                      </p>
                    ) : null}
                    {item.name === "theme" ? (
                      <p className="pt-1 font-sans text-[12px] leading-relaxed text-muted-foreground">
                        Automatically installs <code className="font-mono text-[11px]">max</code>.
                        Note: sets phi type/spacing tokens and Catppuccin Latte/Mocha variables for
                        Tailwind CSS v4. Place the <code className="font-mono text-[11px]">@import</code>{" "}
                        at the top of <code className="font-mono text-[11px]">globals.css</code> right
                        after <code className="font-mono text-[11px]">@import &quot;tailwindcss&quot;;</code>.
                      </p>
                    ) : null}
                    {item.name === "og" ? (
                      <p className="pt-1 font-sans text-[12px] leading-relaxed text-muted-foreground">
                        Automatically installs <code className="font-mono text-[11px]">glass</code>.
                        Imports <code className="font-mono text-[11px]">./og.css</code> directly (works
                        in Next.js App Router &amp; Vite; in Pages Router import{" "}
                        <code className="font-mono text-[11px]">og.css</code> in{" "}
                        <code className="font-mono text-[11px]">_app.tsx</code>).
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                      Usage
                    </p>
                    <pre className="overflow-x-auto rounded-xl border border-white/10 bg-background p-3.5 font-mono text-[12px] leading-relaxed text-foreground">
                      <code>{item.usageSnippet}</code>
                    </pre>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="glass-api" aria-labelledby="glass-api-heading" className="grid gap-5 rounded-[24px] border border-white/10 bg-card p-6 md:p-7">
          <div>
            <h2 id="glass-api-heading" className="font-sans text-[24px] font-medium text-foreground">
              Glass Backdrop Contract &amp; Props
            </h2>
            <p className="mt-1 font-sans text-[14px] leading-relaxed text-muted-foreground">
              Glass samples whatever sits behind it using one of two backdrop modes:
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-background/80 p-4">
              <p className="font-mono text-[12px] font-semibold text-primary">
                1. Fast scene cropping (recommended over photos)
              </p>
              <p className="mt-1.5 font-sans text-[13px] leading-relaxed text-muted-foreground">
                Add <code className="font-mono text-[12px] text-foreground">data-glass-over-scene</code>{" "}
                on a container and <code className="font-mono text-[12px] text-foreground">data-glass-scene</code>{" "}
                on its background <code className="font-mono text-[12px] text-foreground">&lt;img&gt;</code>{" "}
                (with <code className="font-mono text-[12px] text-foreground">crossOrigin=&quot;anonymous&quot;</code>{" "}
                for remote images).
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-background/80 p-4">
              <p className="font-mono text-[12px] font-semibold text-accent">
                2. DOM capture &amp; shared GlassStage
              </p>
              <p className="mt-1.5 font-sans text-[13px] leading-relaxed text-muted-foreground">
                Add <code className="font-mono text-[12px] text-foreground">data-glass-capture</code> on
                a parent section to refract arbitrary HTML/CSS via{" "}
                <code className="font-mono text-[12px] text-foreground">html-to-image</code>. For pages
                with many glass controls, wrap them in one{" "}
                <code className="font-mono text-[12px] text-foreground">&lt;GlassStage&gt;</code> and
                mark surfaces with <code className="font-mono text-[12px] text-foreground">data-glass-face</code>.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/10 bg-background">
            <table className="w-full border-collapse text-left font-sans text-[13px]">
              <thead>
                <tr className="border-b border-white/10 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  <th className="px-4 py-3">Prop</th>
                  <th className="px-4 py-3">Glass default</th>
                  <th className="px-4 py-3">GlassText default</th>
                  <th className="px-4 py-3">Description</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(GLASS_DEFAULTS) as Array<keyof typeof GLASS_DEFAULTS>).map((key) => (
                  <tr key={key} className="border-b border-white/5 last:border-b-0">
                    <td className="px-4 py-2.5 font-mono text-[12px] font-medium text-foreground">
                      {key}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[12px] text-primary">
                      {GLASS_DEFAULTS[key]}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[12px] text-accent">
                      {GLASS_TEXT_DEFAULTS[key]}
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {PROP_DESCRIPTIONS[key]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <WaitlistSection waitlistEnabled={waitlistEnabled} compact />
      </main>
    </div>
  )
}
