import * as React from "react"
import { Slot } from "@radix-ui/react-slot"

import { cn } from "@/lib/utils"

import type { GlassSettings } from "./glass/defaults"
import { Glass } from "./glass/glass"

export const GLASS_NAV_DEFAULTS = {
  ior: 1.55,
  chromatic: 0.06,
  edgeWidth: 22,
  specPower: 52,
  specIntensity: 0.85,
  fresnelIntensity: 1.0,
  blur: 1.6,
  split: 0.1,
  splitAngle: 130,
  falloff: 48,
} as const satisfies GlassSettings

export type GlassNavTone = "dark" | "light" | "surface"

const SHELL_TONE_CLASSES: Record<GlassNavTone, string> = {
  dark: "border border-white/20 forced-colors:border-[CanvasText]",
  light: "border border-white/60 forced-colors:border-[CanvasText]",
  surface: "border border-border/80 forced-colors:border-[CanvasText]",
}

const SURFACE_TONE_CLASSES: Record<GlassNavTone, string> = {
  dark: "bg-black/50 text-white",
  light: "bg-white/75 text-slate-900",
  surface: "bg-card/85 text-card-foreground",
}

export type GlassNavProps = Omit<React.ComponentProps<"nav">, "ref"> &
  Partial<GlassSettings> & {
    ref?: React.Ref<HTMLElement>
    as?: "nav" | "div"
    tone?: GlassNavTone
    sticky?: boolean
    barClassName?: string
    wrapperClassName?: string
  }

export function GlassNav({
  ref,
  as = "nav",
  className,
  barClassName,
  wrapperClassName,
  children,
  tone = "dark",
  sticky = false,
  ior = GLASS_NAV_DEFAULTS.ior,
  chromatic = GLASS_NAV_DEFAULTS.chromatic,
  edgeWidth = GLASS_NAV_DEFAULTS.edgeWidth,
  specPower = GLASS_NAV_DEFAULTS.specPower,
  specIntensity = GLASS_NAV_DEFAULTS.specIntensity,
  fresnelIntensity = GLASS_NAV_DEFAULTS.fresnelIntensity,
  blur = GLASS_NAV_DEFAULTS.blur,
  split = GLASS_NAV_DEFAULTS.split,
  splitAngle = GLASS_NAV_DEFAULTS.splitAngle,
  falloff = GLASS_NAV_DEFAULTS.falloff,
  ...navProps
}: GlassNavProps) {
  const innerClassName = cn(
    "flex min-h-12 w-full flex-wrap items-center justify-between gap-2 px-3 py-1.5 sm:flex-nowrap sm:px-4 md:min-h-14",
    SURFACE_TONE_CLASSES[tone],
    className
  )

  const bar = (
    <Glass
      ior={ior}
      chromatic={chromatic}
      edgeWidth={edgeWidth}
      specPower={specPower}
      specIntensity={specIntensity}
      fresnelIntensity={fresnelIntensity}
      blur={blur}
      split={split}
      splitAngle={splitAngle}
      falloff={falloff}
      data-glass-primitive="nav"
      data-tone={tone}
      className={cn(
        "mx-auto w-full max-w-[760px] rounded-full bg-transparent shadow-[0_16px_40px_-8px_rgba(0,0,0,0.45)] data-[glass-fallback=true]:backdrop-blur-md",
        SHELL_TONE_CLASSES[tone],
        barClassName
      )}
    >
      {as === "div" ? (
        <div
          ref={ref as React.Ref<HTMLDivElement>}
          data-slot="glass-nav"
          data-tone={tone}
          className={innerClassName}
          {...(navProps as React.HTMLAttributes<HTMLDivElement>)}
        >
          {children}
        </div>
      ) : (
        <nav
          ref={ref}
          data-slot="glass-nav"
          data-tone={tone}
          className={innerClassName}
          {...navProps}
        >
          {children}
        </nav>
      )}
    </Glass>
  )

  if (!sticky && !wrapperClassName) return bar

  return (
    <div
      data-slot="glass-nav-wrapper"
      className={cn(sticky && "sticky top-3 z-30 md:top-4", wrapperClassName)}
    >
      {bar}
    </div>
  )
}

export function GlassNavBrand({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-nav-brand"
      className={cn(
        "inline-flex shrink-0 items-center gap-2 px-1.5 font-sans text-[14px] font-semibold tracking-tight sm:text-[15px]",
        className
      )}
      {...props}
    />
  )
}

export function GlassNavLinks({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-nav-links"
      className={cn(
        "flex min-w-0 items-center gap-0.5 overflow-x-auto sm:gap-1",
        className
      )}
      {...props}
    />
  )
}

export type GlassNavLinkProps = React.ComponentProps<"a"> & {
  active?: boolean
  asChild?: boolean
}

export function GlassNavLink({
  className,
  active = false,
  asChild = false,
  "aria-current": ariaCurrent,
  ...props
}: GlassNavLinkProps) {
  const Comp = asChild ? Slot : "a"

  return (
    <Comp
      data-slot="glass-nav-link"
      data-active={active ? "true" : undefined}
      aria-current={ariaCurrent ?? (active ? "page" : undefined)}
      className={cn(
        "inline-flex min-h-9 shrink-0 items-center justify-center rounded-full px-3 py-1.5 font-sans text-[13px] font-medium whitespace-nowrap text-current/85 transition-colors hover:bg-current/10 hover:text-current focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current motion-reduce:transition-none forced-colors:focus-visible:outline-[Highlight]",
        active &&
          "bg-current/15 font-semibold text-current forced-colors:underline forced-colors:decoration-2",
        className
      )}
      {...props}
    />
  )
}

export function GlassNavActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-nav-actions"
      className={cn("flex shrink-0 items-center gap-1.5", className)}
      {...props}
    />
  )
}
