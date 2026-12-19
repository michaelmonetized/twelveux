"use client"

import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"

import { cn } from "@/lib/utils"

import { mergeGlassSettings, type GlassSettings } from "./glass/defaults"
import { Glass } from "./glass/glass"

export const GLASS_INPUT_DEFAULTS = {
  ior: 1.55,
  chromatic: 0.05,
  edgeWidth: 14,
  specPower: 52,
  specIntensity: 0.75,
  fresnelIntensity: 0.95,
  blur: 1.2,
  split: 0.08,
  splitAngle: 130,
  falloff: 32,
} as const satisfies GlassSettings

export type GlassInputTone = "dark" | "light" | "surface"
export type GlassInputSize = "sm" | "default" | "lg"

const SHELL_TONE_CLASSES: Record<GlassInputTone, string> = {
  dark: "border border-white/40 forced-colors:border-[FieldText]",
  light: "border border-slate-900/50 forced-colors:border-[FieldText]",
  surface: "border border-border/85 forced-colors:border-[FieldText]",
}

const SHELL_INVALID_CLASSES: Record<GlassInputTone, string> = {
  dark: "border border-rose-400 forced-colors:border-2 forced-colors:border-[FieldText]",
  light: "border border-rose-700 forced-colors:border-2 forced-colors:border-[FieldText]",
  surface: "border border-destructive forced-colors:border-2 forced-colors:border-[FieldText]",
}

const FOCUS_RING_CLASSES =
  "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background"

const INVALID_FOCUS_RING_CLASSES: Record<GlassInputTone, string> = {
  dark: "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-rose-400 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
  light:
    "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-rose-700 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
  surface:
    "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-destructive has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
}

const SURFACE_TONE_CLASSES: Record<GlassInputTone, string> = {
  dark: "bg-black/70 text-white placeholder:text-white/75",
  light: "bg-white/88 text-slate-900 placeholder:text-slate-600",
  surface:
    "bg-card/95 text-card-foreground placeholder:text-card-foreground/90 dark:placeholder:text-muted-foreground",
}

const INPUT_SIZE_CLASSES: Record<GlassInputSize, string> = {
  sm: "min-h-9 px-3 py-1.5 text-[16px] md:text-[14px]",
  default: "min-h-11 px-3.5 py-2 text-[16px] md:text-[14px]",
  lg: "min-h-12 px-4 py-2.5 text-[16px]",
}

const LABEL_TONE_CLASSES: Record<GlassInputTone, string> = {
  dark: "text-white",
  light: "text-slate-900",
  surface: "text-foreground",
}

function isAriaInvalid(
  value: React.AriaAttributes["aria-invalid"]
): boolean {
  return (
    value === true ||
    value === "true" ||
    value === "grammar" ||
    value === "spelling"
  )
}

export type GlassInputProps = Omit<
  React.ComponentPropsWithoutRef<"input">,
  "size"
> & {
  tone?: GlassInputTone
  size?: GlassInputSize
  /** Optional native HTML `size` attribute for `<input>`. */
  htmlSize?: number
  /**
   * Render as a `[data-glass-face]` element with zero dedicated WebGL contexts
   * for use inside `<GlassStage>` or dense form layouts.
   */
  staged?: boolean
  /** Optical shader overrides (applies when `staged` is `false`). */
  glass?: Partial<GlassSettings>
  glassClassName?: string
}

export const GlassInput = React.forwardRef<HTMLInputElement, GlassInputProps>(
  function GlassInput(
    {
      className,
      glassClassName,
      tone = "dark",
      size = "default",
      htmlSize,
      type = "text",
      disabled,
      staged = false,
      glass,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref
  ) {
    const settings = mergeGlassSettings(GLASS_INPUT_DEFAULTS, glass)
    const invalid = isAriaInvalid(ariaInvalid)
    const isDisabled = Boolean(disabled)

    const shellClasses = cn(
      "block w-full min-w-0 rounded-xl bg-transparent shadow-[0_10px_28px_-8px_rgba(0,0,0,0.45)] transition-shadow duration-150 motion-reduce:transition-none",
      invalid ? SHELL_INVALID_CLASSES[tone] : SHELL_TONE_CLASSES[tone],
      invalid ? INVALID_FOCUS_RING_CLASSES[tone] : FOCUS_RING_CLASSES,
      "forced-colors:has-[:disabled]:border-[GrayText]",
      isDisabled && "cursor-not-allowed opacity-50",
      glassClassName
    )

    const field = (
      <input
        ref={ref}
        type={type}
        size={htmlSize}
        disabled={disabled}
        aria-invalid={ariaInvalid}
        data-slot="glass-input"
        data-tone={tone}
        data-invalid={invalid ? "" : undefined}
        data-disabled={isDisabled ? "" : undefined}
        data-staged={staged ? "true" : undefined}
        className={cn(
          "block w-full min-w-0 rounded-xl font-sans leading-normal transition-colors motion-reduce:transition-none",
          "outline-none focus-visible:outline-none forced-colors:focus-visible:outline-solid forced-colors:focus-visible:outline-2 forced-colors:focus-visible:-outline-offset-2 forced-colors:focus-visible:outline-[Highlight]",
          "disabled:cursor-not-allowed",
          SURFACE_TONE_CLASSES[tone],
          INPUT_SIZE_CLASSES[size],
          className
        )}
        {...props}
      />
    )

    if (staged) {
      return (
        <div
          data-glass-face=""
          data-slot="glass"
          data-glass-primitive="input"
          data-tone={tone}
          data-invalid={invalid ? "" : undefined}
          data-disabled={isDisabled ? "" : undefined}
          data-staged="true"
          className={cn(
            "relative overflow-hidden backdrop-blur-md [[data-glass-stage=active]_&]:backdrop-blur-none",
            shellClasses
          )}
        >
          {field}
        </div>
      )
    }

    return (
      <Glass
        {...settings}
        data-glass-primitive="input"
        data-tone={tone}
        data-invalid={invalid ? "" : undefined}
        data-disabled={isDisabled ? "" : undefined}
        className={cn(
          "data-[glass-fallback=true]:backdrop-blur-md",
          shellClasses
        )}
      >
        {field}
      </Glass>
    )
  }
)
GlassInput.displayName = "GlassInput"

export type GlassTextareaProps = React.ComponentPropsWithoutRef<"textarea"> & {
  tone?: GlassInputTone
  /**
   * Render as a `[data-glass-face]` element with zero dedicated WebGL contexts
   * for use inside `<GlassStage>` or dense form layouts.
   */
  staged?: boolean
  /** Optical shader overrides (applies when `staged` is `false`). */
  glass?: Partial<GlassSettings>
  glassClassName?: string
}

export const GlassTextarea = React.forwardRef<
  HTMLTextAreaElement,
  GlassTextareaProps
>(function GlassTextarea(
  {
    className,
    glassClassName,
    tone = "dark",
    disabled,
    staged = false,
    glass,
    "aria-invalid": ariaInvalid,
    ...props
  },
  ref
) {
  const settings = mergeGlassSettings(GLASS_INPUT_DEFAULTS, glass)
  const invalid = isAriaInvalid(ariaInvalid)
  const isDisabled = Boolean(disabled)

  const shellClasses = cn(
    "block w-full min-w-0 rounded-2xl bg-transparent shadow-[0_12px_32px_-8px_rgba(0,0,0,0.45)] transition-shadow duration-150 motion-reduce:transition-none",
    invalid ? SHELL_INVALID_CLASSES[tone] : SHELL_TONE_CLASSES[tone],
    invalid ? INVALID_FOCUS_RING_CLASSES[tone] : FOCUS_RING_CLASSES,
    "forced-colors:has-[:disabled]:border-[GrayText]",
    isDisabled && "cursor-not-allowed opacity-50",
    glassClassName
  )

  const field = (
    <textarea
      ref={ref}
      disabled={disabled}
      aria-invalid={ariaInvalid}
      data-slot="glass-textarea"
      data-tone={tone}
      data-invalid={invalid ? "" : undefined}
      data-disabled={isDisabled ? "" : undefined}
      data-staged={staged ? "true" : undefined}
      className={cn(
        "block min-h-24 w-full min-w-0 resize-y rounded-2xl px-3.5 py-2.5 font-sans text-[16px] leading-relaxed transition-colors motion-reduce:transition-none md:text-[14px]",
        "outline-none focus-visible:outline-none forced-colors:focus-visible:outline-solid forced-colors:focus-visible:outline-2 forced-colors:focus-visible:-outline-offset-2 forced-colors:focus-visible:outline-[Highlight]",
        "disabled:cursor-not-allowed",
        SURFACE_TONE_CLASSES[tone],
        className
      )}
      {...props}
    />
  )

  if (staged) {
    return (
      <div
        data-glass-face=""
        data-slot="glass"
        data-glass-primitive="textarea"
        data-tone={tone}
        data-invalid={invalid ? "" : undefined}
        data-disabled={isDisabled ? "" : undefined}
        data-staged="true"
        className={cn(
          "relative overflow-hidden backdrop-blur-md [[data-glass-stage=active]_&]:backdrop-blur-none",
          shellClasses
        )}
      >
        {field}
      </div>
    )
  }

  return (
    <Glass
      {...settings}
      data-glass-primitive="textarea"
      data-tone={tone}
      data-invalid={invalid ? "" : undefined}
      data-disabled={isDisabled ? "" : undefined}
      className={cn(
        "data-[glass-fallback=true]:backdrop-blur-md",
        shellClasses
      )}
    >
      {field}
    </Glass>
  )
})
GlassTextarea.displayName = "GlassTextarea"

export type GlassLabelProps = React.ComponentPropsWithoutRef<
  typeof LabelPrimitive.Root
> & {
  tone?: GlassInputTone
  disabled?: boolean
}

export const GlassLabel = React.forwardRef<
  React.ComponentRef<typeof LabelPrimitive.Root>,
  GlassLabelProps
>(function GlassLabel(
  { className, tone = "dark", disabled = false, ...props },
  ref
) {
  return (
    <LabelPrimitive.Root
      ref={ref}
      data-slot="glass-label"
      data-tone={tone}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "inline-flex select-none items-center gap-1.5 font-sans text-[13px] font-medium leading-snug",
        LABEL_TONE_CLASSES[tone],
        disabled && "cursor-not-allowed opacity-60",
        className
      )}
      {...props}
    />
  )
})
GlassLabel.displayName = "GlassLabel"
