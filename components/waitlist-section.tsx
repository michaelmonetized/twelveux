"use client"

import * as React from "react"
import Link from "next/link"
import { Bell, CheckCircle2, ExternalLink, Layers, Sparkles } from "lucide-react"

import { CopyCommand } from "@/components/copy-command"
import { RELEASES_ATOM_URL, RELEASES_URL } from "@/lib/registry-meta"

type WaitlistSectionProps = {
  waitlistEnabled: boolean
  compact?: boolean
}

export function WaitlistSection({
  waitlistEnabled,
  compact = false,
}: WaitlistSectionProps) {
  const [email, setEmail] = React.useState("")
  const [tier, setTier] = React.useState<"pro" | "team" | "updates">("pro")
  const [company, setCompany] = React.useState("")
  const [status, setStatus] = React.useState<"idle" | "submitting" | "done" | "error">("idle")
  const [message, setMessage] = React.useState("")

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("submitting")
    setMessage("")
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, tier, company }),
      })
      const data = (await response.json().catch(() => ({}))) as { error?: string }
      if (!response.ok) {
        setStatus("error")
        setMessage(data.error ?? "Something went wrong. Please try again.")
        return
      }
      setStatus("done")
      setEmail("")
      setMessage("You are on the notify list. We will reach out when Pro & Team packs launch.")
    } catch {
      setStatus("error")
      setMessage("Network error. Please try again or watch releases on GitHub.")
    }
  }

  return (
    <section
      id="waitlist"
      aria-labelledby="waitlist-heading"
      className={
        compact
          ? "grid gap-5 rounded-[24px] border border-white/10 bg-card p-6 text-card-foreground"
          : "grid gap-6 rounded-[28px] border border-white/10 bg-card p-6 text-card-foreground md:p-8"
      }
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
            Access &amp; upcoming packs
          </p>
          <h2
            id="waitlist-heading"
            className="mt-1.5 font-sans text-[26px] font-medium leading-tight tracking-tight text-foreground md:text-[32px]"
          >
            Free registry now. Pro &amp; Team packs coming soon.
          </h2>
        </div>
        <p className="max-w-md font-sans text-[13px] leading-relaxed text-muted-foreground">
          No checkout or billing is active. Install every free component right now via{" "}
          <code className="font-mono text-[12px] text-foreground">shadcn add</code>, or opt in to
          be notified when expanded shader and kit packs ship.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <article className="flex flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-background/80 p-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-sans text-[18px] font-semibold text-foreground">
                Free Registry
              </h3>
              <span className="rounded-full bg-[#a6e3a1]/15 px-2.5 py-1 font-mono text-[11px] font-medium text-[#a6e3a1]">
                Live now
              </span>
            </div>
            <p className="font-sans text-[13px] leading-relaxed text-muted-foreground">
              Everything in the hosted twelveux registry — ready to drop into Tailwind v4 and
              shadcn/ui projects with zero account or token required.
            </p>
            <ul className="space-y-2 pt-1 font-sans text-[13px] leading-relaxed text-foreground/90">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-[#a6e3a1]" aria-hidden="true" />
                <span>9 primitives: Card, Nav, Button, Dialog, Tabs, Badge, Input, Switch &amp; Sheet</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-[#a6e3a1]" aria-hidden="true" />
                <span>Glass, GlassText &amp; shared GlassStage engine</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-[#a6e3a1]" aria-hidden="true" />
                <span>Max typeface, Catppuccin phi theme &amp; OG Kit</span>
              </li>
            </ul>
          </div>
          <Link
            href="/docs"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 px-4 font-sans text-[13px] font-medium text-foreground transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Read quickstart docs
          </Link>
        </article>

        <article className="flex flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-background/50 p-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-sans text-[18px] font-semibold text-foreground">Pro Pack</h3>
              <span className="rounded-full border border-primary/35 bg-primary/15 px-2.5 py-1 font-mono text-[11px] font-medium text-primary">
                Coming soon
              </span>
            </div>
            <p className="font-sans text-[13px] leading-relaxed text-muted-foreground">
              Expanded material shaders and production templates for solo builders and studios. Not
              for sale yet — join the notify list for early access.
            </p>
            <ul className="space-y-2 pt-1 font-sans text-[13px] leading-relaxed text-foreground/85">
              <li className="flex items-center gap-2">
                <Sparkles className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Additional refractive &amp; frosted WebGL shaders</span>
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Full-page marketing &amp; dashboard templates</span>
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Design token presets &amp; Figma variables</span>
              </li>
            </ul>
          </div>
          <p className="font-mono text-[11px] text-muted-foreground">
            Status: in development · no checkout
          </p>
        </article>

        <article className="flex flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-background/50 p-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-sans text-[18px] font-semibold text-foreground">Team Pack</h3>
              <span className="rounded-full border border-accent/35 bg-accent/15 px-2.5 py-1 font-mono text-[11px] font-medium text-accent">
                Waitlist
              </span>
            </div>
            <p className="font-sans text-[13px] leading-relaxed text-muted-foreground">
              Multi-seat registry access and private design-system kits for product teams shipping
              bespoke interfaces.
            </p>
            <ul className="space-y-2 pt-1 font-sans text-[13px] leading-relaxed text-foreground/85">
              <li className="flex items-center gap-2">
                <Layers className="size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>Private registry namespace &amp; team distribution</span>
              </li>
              <li className="flex items-center gap-2">
                <Layers className="size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>Custom shader presets &amp; component kits</span>
              </li>
              <li className="flex items-center gap-2">
                <Layers className="size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>Priority component requests &amp; release notes</span>
              </li>
            </ul>
          </div>
          <p className="font-mono text-[11px] text-muted-foreground">
            Status: planned · notify on launch
          </p>
        </article>
      </div>

      <div className="rounded-2xl border border-primary/25 bg-background/90 p-5">
        {waitlistEnabled ? (
          <form onSubmit={(e) => void handleSubmit(e)} className="grid gap-4">
            <div className="flex items-center gap-2 text-foreground">
              <Bell className="size-4 text-primary" aria-hidden="true" />
              <h3 className="font-sans text-[16px] font-semibold">
                Get notified when Pro &amp; Team launch
              </h3>
            </div>
            <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
              <label className="grid gap-1">
                <span className="sr-only">Email address</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 rounded-xl border border-white/15 bg-card px-3.5 font-sans text-[14px] text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                />
              </label>
              <label className="grid gap-1">
                <span className="sr-only">Pack interest</span>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as "pro" | "team" | "updates")}
                  aria-label="Pack interest"
                  className="h-11 rounded-xl border border-white/15 bg-card px-3 font-sans text-[13px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <option value="pro">Pro Pack</option>
                  <option value="team">Team Pack</option>
                  <option value="updates">Release updates</option>
                </select>
              </label>
              <button
                type="submit"
                disabled={status === "submitting"}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 font-sans text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {status === "submitting" ? "Saving..." : "Notify me"}
              </button>
            </div>
            <label className="sr-only" aria-hidden="true">
              Company
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </label>
            {message ? (
              <p
                role={status === "error" ? "alert" : "status"}
                className={
                  status === "error"
                    ? "font-sans text-[13px] text-destructive"
                    : "font-sans text-[13px] text-[#a6e3a1]"
                }
              >
                {message}
              </p>
            ) : null}
          </form>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr] lg:items-center">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-foreground">
                <Bell className="size-4 text-primary" aria-hidden="true" />
                <h3 className="font-sans text-[16px] font-semibold">
                  Get notified when Pro &amp; Team packs ship
                </h3>
              </div>
              <p className="font-sans text-[13px] leading-relaxed text-muted-foreground">
                Paid tiers are not live and no checkout is enabled. Follow GitHub Releases or
                subscribe to the Atom feed to get notified the moment Pro &amp; Team packs open.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 font-sans text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span>Watch releases on GitHub</span>
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
                <Link
                  href="/docs"
                  className="inline-flex h-10 items-center rounded-xl border border-white/15 bg-white/5 px-4 font-sans text-[13px] font-medium text-foreground transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Install free items now
                </Link>
              </div>
            </div>
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                No GitHub account? Subscribe via RSS / Atom
              </p>
              <CopyCommand
                command={RELEASES_ATOM_URL}
                label="Copy GitHub Releases Atom feed URL"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
