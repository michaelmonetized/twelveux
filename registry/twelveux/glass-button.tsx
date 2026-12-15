"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"

import { cn } from "@/lib/utils"

import type { GlassSettings } from "./glass/defaults"
import { Glass } from "./glass/glass"

export const GLASS_BUTTON_DEFAULTS = {
  ior: 1.8,
  chromatic: 0.08,
  edgeWidth: 12,
  specPower: 48,
  specIntensity: 0.9,
  fresnelIntensity: 1.0,
  blur: 0.8,
  split: 0.12,
  splitAngle: 130,
  falloff: 28,
} as const satisfies GlassSettings

export type GlassButtonVariant = "default" | "primary" | "subtle" | "outline"
export type GlassButtonSize = "sm" | "default" | "lg" | "icon"
export type GlassButtonRadius = "md" | "lg" | "xl" | "full"

const RADIUS_CLASSES: Record<GlassButtonRadius, string> = {
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
}

const SHELL_VARIANT_CLASSES: Record<GlassButtonVariant, string> = {
  default: "border border-white/25 forced-colors:border-[ButtonText]",
  primary: "border border-white/30 forced-colors:border-[ButtonText]",
  subtle: "border border-white/20 forced-colors:border-[ButtonText]",
  outline: "border border-white/50 forced-colors:border-[ButtonText]",
}

const BUTTON_VARIANT_CLASSES: Record<GlassButtonVariant, string> = {
  default: "bg-black/50 text-white hover:bg-black/65",
  primary: "bg-primary/90 text-primary-foreground hover:bg-primary",
  subtle: "bg-black/35 text-white hover:bg-black/50",
  outline: "bg-black/35 text-white hover:bg-black/50",
}

const SIZE_CLASSES: Record<GlassButtonSize, string> = {
  sm: "min-h-9 px-3.5 py-1.5 text-[13px]",
  default: "min-h-10 px-5 py-2 text-[14px]",
  lg: "min-h-12 px-7 py-2.5 text-[15px]",
  icon: "size-10 p-0",
}

function mergeGlassSettings(overrides?: Partial<GlassSettings>): GlassSettings {
  if (!overrides) return { ...GLASS_BUTTON_DEFAULTS }
  return {
    ior: overrides.ior ?? GLASS_BUTTON_DEFAULTS.ior,
    chromatic: overrides.chromatic ?? GLASS_BUTTON_DEFAULTS.chromatic,
    edgeWidth: overrides.edgeWidth ?? GLASS_BUTTON_DEFAULTS.edgeWidth,
    specPower: overrides.specPower ?? GLASS_BUTTON_DEFAULTS.specPower,
    specIntensity: overrides.specIntensity ?? GLASS_BUTTON_DEFAULTS.specIntensity,
    fresnelIntensity: overrides.fresnelIntensity ?? GLASS_BUTTON_DEFAULTS.fresnelIntensity,
    blur: overrides.blur ?? GLASS_BUTTON_DEFAULTS.blur,
    split: overrides.split ?? GLASS_BUTTON_DEFAULTS.split,
    splitAngle: overrides.splitAngle ?? GLASS_BUTTON_DEFAULTS.splitAngle,
    falloff: overrides.falloff ?? GLASS_BUTTON_DEFAULTS.falloff,
  }
}

export type GlassButtonProps = React.ComponentProps<"button"> & {
  asChild?: boolean
  variant?: GlassButtonVariant
  size?: GlassButtonSize
  radius?: GlassButtonRadius
  fullWidth?: boolean
  glass?: Partial<GlassSettings>
  glassClassName?: string
}

export function GlassButton({
  className,
  glassClassName,
  variant = "default",
  size = "default",
  radius = "xl",
  fullWidth = false,
  asChild = false,
  glass,
  disabled,
  type,
  tabIndex,
  onClick,
  onClickCapture,
  "aria-disabled": ariaDisabled,
  ...props
}: GlassButtonProps) {
  const Comp = asChild ? Slot : "button"
  const settings = mergeGlassSettings(glass)
  const isDisabled = Boolean(disabled || ariaDisabled === true || ariaDisabled === "true")
  const radiusClass = RADIUS_CLASSES[radius]

  const handleClickCapture: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    if (isDisabled) {
      event.preventDefault()
      event.stopPropagation()
      return
    }
    onClickCapture?.(event)
  }

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    if (isDisabled) {
      event.preventDefault()
      event.stopPropagation()
      return
    }
    onClick?.(event)
  }

  return (
    <Glass
      {...settings}
      data-glass-primitive="button"
      data-variant={variant}
      data-disabled={isDisabled ? "" : undefined}
      className={cn(
        fullWidth ? "flex w-full" : "inline-flex",
        "p-0 bg-transparent shadow-[0_12px_32px_-8px_rgba(0,0,0,0.45)] transition-transform duration-150 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 data-[glass-fallback=true]:backdrop-blur-md",
        "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
        "has-[:disabled]:pointer-events-none has-[:disabled]:opacity-50 has-[[aria-disabled=true]]:pointer-events-none has-[[aria-disabled=true]]:opacity-50",
        isDisabled && "pointer-events-none opacity-50",
        radiusClass,
        SHELL_VARIANT_CLASSES[variant],
        glassClassName
      )}
    >
      <Comp
        data-slot="glass-button"
        data-variant={variant}
        data-disabled={isDisabled ? "" : undefined}
        {...(!asChild ? { type: type ?? "button", disabled } : {})}
        aria-disabled={isDisabled ? true : ariaDisabled}
        tabIndex={asChild && isDisabled ? -1 : tabIndex}
        onClickCapture={handleClickCapture}
        onClick={handleClick}
        className={cn(
          "flex h-full w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-sans font-semibold transition-colors motion-reduce:transition-none",
          "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-transparent forced-colors:focus-visible:outline-[Highlight]",
          "disabled:pointer-events-none disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          radiusClass,
          BUTTON_VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className
        )}
        {...props}
      />
    </Glass>
  )
}
