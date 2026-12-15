"use client"

import * as React from "react"
import { Slot, Slottable } from "@radix-ui/react-slot"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

import { mergeGlassSettings, type GlassSettings } from "./glass/defaults"
import { Glass } from "./glass/glass"

export const GLASS_BADGE_DEFAULTS = {
  ior: 1.75,
  chromatic: 0.06,
  edgeWidth: 8,
  specPower: 46,
  specIntensity: 0.85,
  fresnelIntensity: 0.95,
  blur: 0.6,
  split: 0.1,
  splitAngle: 130,
  falloff: 20,
} as const satisfies GlassSettings

export type GlassBadgeVariant =
  | "default"
  | "primary"
  | "success"
  | "warning"
  | "destructive"
  | "outline"

export type GlassBadgeSize = "sm" | "default" | "lg"

const SHELL_VARIANT_CLASSES: Record<GlassBadgeVariant, string> = {
  default: "border border-white/25 forced-colors:border-[CanvasText]",
  primary: "border border-white/30 forced-colors:border-[CanvasText]",
  success: "border border-emerald-300/45 forced-colors:border-[CanvasText]",
  warning: "border border-amber-300/50 forced-colors:border-[CanvasText]",
  destructive: "border border-rose-300/45 forced-colors:border-[CanvasText]",
  outline: "border border-white/60 forced-colors:border-[CanvasText]",
}

const SURFACE_VARIANT_CLASSES: Record<GlassBadgeVariant, string> = {
  default: "bg-black/65 text-white",
  primary: "bg-primary/95 text-primary-foreground",
  success: "bg-emerald-950/85 text-emerald-50",
  warning: "bg-amber-950/90 text-amber-50",
  destructive: "bg-rose-950/85 text-rose-50",
  outline: "bg-black/60 text-white",
}

const DOT_VARIANT_CLASSES: Record<GlassBadgeVariant, string> = {
  default: "bg-white",
  primary: "bg-primary-foreground",
  success: "bg-emerald-300",
  warning: "bg-amber-300",
  destructive: "bg-rose-300",
  outline: "bg-white",
}

const SIZE_CLASSES: Record<GlassBadgeSize, string> = {
  sm: "min-h-6 px-2.5 py-0.5 text-[11px]",
  default: "min-h-7 px-3 py-1 text-[12px]",
  lg: "min-h-8 px-3.5 py-1 text-[13px]",
}

export type GlassBadgeProps = React.ComponentProps<"span"> & {
  variant?: GlassBadgeVariant
  size?: GlassBadgeSize
  asChild?: boolean
  dot?: boolean
  pulse?: boolean
  onDismiss?: () => void
  dismissLabel?: string
  /**
   * Render as a `[data-glass-face]` element with zero dedicated WebGL contexts
   * for use inside `<GlassStage>` or dense badge groups. Optical `glass`
   * overrides apply only when `staged` is `false`.
   */
  staged?: boolean
  /** Optical shader overrides (applies when `staged` is `false`). */
  glass?: Partial<GlassSettings>
  glassClassName?: string
}

export function GlassBadge({
  className,
  glassClassName,
  variant = "default",
  size = "default",
  asChild = false,
  dot = false,
  pulse = false,
  onDismiss,
  dismissLabel = "Remove",
  staged = false,
  glass,
  children,
  ...props
}: GlassBadgeProps) {
  const settings = mergeGlassSettings(GLASS_BADGE_DEFAULTS, glass)
  const canDismiss = Boolean(onDismiss) && !asChild

  const dotNode = dot ? (
    <span
      aria-hidden="true"
      className={cn(
        "size-1.5 shrink-0 rounded-full",
        DOT_VARIANT_CLASSES[variant],
        pulse && "motion-safe:animate-pulse"
      )}
    />
  ) : null

  const innerClassName = cn(
    "inline-flex h-full w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-sans font-medium leading-none transition-colors motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
    asChild &&
      "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-transparent forced-colors:focus-visible:outline-[Highlight]",
    SURFACE_VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    canDismiss && "pr-1",
    className
  )

  const content = asChild ? (
    <Slot
      data-slot="glass-badge"
      data-variant={variant}
      data-staged={staged ? "true" : undefined}
      className={innerClassName}
      {...props}
    >
      {dotNode}
      <Slottable>{children}</Slottable>
    </Slot>
  ) : (
    <span
      data-slot="glass-badge"
      data-variant={variant}
      data-staged={staged ? "true" : undefined}
      className={innerClassName}
      {...props}
    >
      {dotNode}
      <span>{children}</span>
      {canDismiss ? (
        <button
          type="button"
          aria-label={dismissLabel}
          onClick={onDismiss}
          className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-current/85 transition-colors hover:bg-current/20 hover:text-current focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current motion-reduce:transition-none forced-colors:focus-visible:outline-[Highlight]"
        >
          <X className="size-3" aria-hidden="true" />
        </button>
      ) : null}
    </span>
  )

  const focusRingClass =
    asChild &&
    "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background"

  if (staged) {
    return (
      <span
        data-glass-face=""
        data-slot="glass"
        data-glass-primitive="badge"
        data-variant={variant}
        data-staged="true"
        className={cn(
          "relative inline-flex overflow-hidden rounded-full bg-transparent shadow-[0_8px_24px_-6px_rgba(0,0,0,0.4)] backdrop-blur-md [[data-glass-stage=active]_&]:backdrop-blur-none",
          focusRingClass,
          SHELL_VARIANT_CLASSES[variant],
          glassClassName
        )}
      >
        {content}
      </span>
    )
  }

  return (
    <Glass
      {...settings}
      data-glass-primitive="badge"
      data-variant={variant}
      className={cn(
        "inline-flex rounded-full bg-transparent shadow-[0_8px_24px_-6px_rgba(0,0,0,0.4)] data-[glass-fallback=true]:backdrop-blur-md",
        focusRingClass,
        SHELL_VARIANT_CLASSES[variant],
        glassClassName
      )}
    >
      {content}
    </Glass>
  )
}
