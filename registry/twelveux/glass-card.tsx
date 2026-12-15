import * as React from "react"

import { cn } from "@/lib/utils"

import type { GlassSettings } from "./glass/defaults"
import { Glass, type GlassProps } from "./glass/glass"

export const GLASS_CARD_DEFAULTS = {
  ior: 1.85,
  chromatic: 0.1,
  edgeWidth: 64,
  specPower: 48,
  specIntensity: 0.85,
  fresnelIntensity: 1.1,
  blur: 2.2,
  split: 0.08,
  splitAngle: 130,
  falloff: 120,
} as const satisfies GlassSettings

export type GlassCardTone = "dark" | "light" | "surface" | "clear"

const SHELL_TONE_CLASSES: Record<GlassCardTone, string> = {
  dark: "border border-white/20 forced-colors:border-[CanvasText]",
  light: "border border-white/60 forced-colors:border-[CanvasText]",
  surface: "border border-border/80 forced-colors:border-[CanvasText]",
  clear: "border border-white/25 forced-colors:border-[CanvasText]",
}

const SURFACE_TONE_CLASSES: Record<GlassCardTone, string> = {
  dark: "bg-black/55 text-white",
  light: "bg-white/75 text-slate-900",
  surface: "bg-card/85 text-card-foreground",
  clear: "bg-black/35 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]",
}

export type GlassCardProps = GlassProps & {
  tone?: GlassCardTone
  interactive?: boolean
  contentClassName?: string
}

export function GlassCard({
  className,
  contentClassName,
  children,
  tone = "dark",
  interactive = false,
  ior = GLASS_CARD_DEFAULTS.ior,
  chromatic = GLASS_CARD_DEFAULTS.chromatic,
  edgeWidth = GLASS_CARD_DEFAULTS.edgeWidth,
  specPower = GLASS_CARD_DEFAULTS.specPower,
  specIntensity = GLASS_CARD_DEFAULTS.specIntensity,
  fresnelIntensity = GLASS_CARD_DEFAULTS.fresnelIntensity,
  blur = GLASS_CARD_DEFAULTS.blur,
  split = GLASS_CARD_DEFAULTS.split,
  splitAngle = GLASS_CARD_DEFAULTS.splitAngle,
  falloff = GLASS_CARD_DEFAULTS.falloff,
  ...props
}: GlassCardProps) {
  return (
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
      data-glass-primitive="card"
      data-tone={tone}
      className={cn(
        "rounded-[28px] bg-transparent shadow-[0_22px_56px_-8px_rgba(0,0,0,0.45)] data-[glass-fallback=true]:backdrop-blur-md",
        SHELL_TONE_CLASSES[tone],
        interactive &&
          "transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className
      )}
      {...props}
    >
      <div
        data-slot="glass-card"
        data-tone={tone}
        className={cn(
          "flex h-full w-full flex-col gap-5 p-5 sm:p-6",
          SURFACE_TONE_CLASSES[tone],
          contentClassName
        )}
      >
        {children}
      </div>
    </Glass>
  )
}

export function GlassCardHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-card-header"
      className={cn(
        "@container/glass-card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 has-data-[slot=glass-card-action]:grid-cols-[1fr_auto]",
        className
      )}
      {...props}
    />
  )
}

export type GlassCardTitleProps = React.ComponentProps<"div"> & {
  as?: "div" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6"
}

export function GlassCardTitle({
  as: Tag = "div",
  className,
  ...props
}: GlassCardTitleProps) {
  return (
    <Tag
      data-slot="glass-card-title"
      className={cn("font-sans text-[20px] font-semibold leading-snug tracking-tight", className)}
      {...props}
    />
  )
}

export function GlassCardDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="glass-card-description"
      className={cn("font-sans text-[14px] leading-relaxed text-current/85", className)}
      {...props}
    />
  )
}

export function GlassCardAction({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

export function GlassCardContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-card-content"
      className={cn("flex flex-col gap-3", className)}
      {...props}
    />
  )
}

export function GlassCardFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-card-footer"
      className={cn("mt-auto flex flex-wrap items-center gap-3", className)}
      {...props}
    />
  )
}
