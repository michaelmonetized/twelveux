"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

import { mergeGlassSettings, type GlassSettings } from "./glass/defaults"
import { Glass } from "./glass/glass"

export const GLASS_SWITCH_DEFAULTS = {
  ior: 1.75,
  chromatic: 0.06,
  edgeWidth: 8,
  specPower: 50,
  specIntensity: 0.9,
  fresnelIntensity: 1.0,
  blur: 0.7,
  split: 0.1,
  splitAngle: 130,
  falloff: 20,
} as const satisfies GlassSettings

export type GlassSwitchTone = "dark" | "light" | "surface"
export type GlassSwitchSize = "sm" | "default" | "lg"

const TRACK_SIZE_CLASSES: Record<GlassSwitchSize, string> = {
  sm: "h-6 w-11",
  default: "h-7 w-12",
  lg: "h-8 w-14",
}

const THUMB_SIZE_CLASSES: Record<GlassSwitchSize, string> = {
  sm: "size-4.5",
  default: "size-5",
  lg: "size-6",
}

const THUMB_TRANSLATE_CLASSES: Record<GlassSwitchSize, string> = {
  sm: "translate-x-5",
  default: "translate-x-5.5",
  lg: "translate-x-6.5",
}

const SHELL_TONE_CLASSES: Record<GlassSwitchTone, string> = {
  dark: "border border-white/40",
  light: "border border-slate-900/50",
  surface: "border border-border",
}

const UNCHECKED_TRACK_CLASSES: Record<GlassSwitchTone, string> = {
  dark: "bg-black/65",
  light: "bg-white/88",
  surface: "bg-card/92",
}

const CHECKED_TRACK_CLASSES: Record<GlassSwitchTone, string> = {
  dark: "bg-primary/95",
  light: "bg-primary/95",
  surface: "bg-primary/95",
}

const UNCHECKED_THUMB_CLASSES: Record<GlassSwitchTone, string> = {
  dark: "bg-white/95",
  light: "bg-slate-800",
  surface: "bg-foreground",
}

const CHECKED_THUMB_CLASSES: Record<GlassSwitchTone, string> = {
  dark: "bg-primary-foreground",
  light: "bg-primary-foreground",
  surface: "bg-primary-foreground",
}

export type GlassSwitchProps = Omit<
  React.ComponentPropsWithoutRef<"button">,
  "onChange" | "role" | "type"
> & {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  tone?: GlassSwitchTone
  size?: GlassSwitchSize
  /**
   * Wrap the visual track in a `>=44x44px` hit target (`min-h-11 min-w-11`) for
   * comfortable touch ergonomics (default `true`).
   */
  touchTarget?: boolean
  /**
   * Render as a `[data-glass-face]` element with zero dedicated WebGL contexts
   * for use inside `<GlassStage>` or dense settings lists.
   */
  staged?: boolean
  /** Optical shader overrides (applies when `staged` is `false`). */
  glass?: Partial<GlassSettings>
  glassClassName?: string
  thumbClassName?: string
  name?: string
  value?: string
  form?: string
  required?: boolean
}

export const GlassSwitch = React.forwardRef<HTMLButtonElement, GlassSwitchProps>(
  function GlassSwitch(
    {
      className,
      glassClassName,
      thumbClassName,
      checked,
      defaultChecked = false,
      onCheckedChange,
      tone = "dark",
      size = "default",
      touchTarget = true,
      staged = false,
      glass,
      disabled,
      name,
      value = "on",
      form,
      required,
      onClick,
      onClickCapture,
      onKeyDown,
      "aria-disabled": ariaDisabled,
      "aria-required": ariaRequired,
      ...props
    },
    ref
  ) {
    const isControlled = checked !== undefined
    const [uncontrolledChecked, setUncontrolledChecked] =
      React.useState(defaultChecked)
    const isChecked = isControlled ? checked : uncontrolledChecked
    const isDisabled = Boolean(
      disabled || ariaDisabled === true || ariaDisabled === "true"
    )
    const state = isChecked ? "checked" : "unchecked"
    const settings = mergeGlassSettings(GLASS_SWITCH_DEFAULTS, glass)

    const handleClickCapture: React.MouseEventHandler<HTMLButtonElement> = (
      event
    ) => {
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
      if (event.defaultPrevented) return
      const next = !isChecked
      if (!isControlled) {
        setUncontrolledChecked(next)
      }
      onCheckedChange?.(next)
    }

    const handleKeyDown: React.KeyboardEventHandler<HTMLButtonElement> = (
      event
    ) => {
      onKeyDown?.(event)
      if (event.defaultPrevented) return
      if (event.key === " " || event.key === "Enter") {
        if (isDisabled || event.repeat) {
          event.preventDefault()
        }
      }
    }

    const trackShellClasses = cn(
      "pointer-events-none inline-flex rounded-full bg-transparent shadow-[0_8px_22px_-6px_rgba(0,0,0,0.45)]",
      "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
      "forced-colors:peer-focus-visible:outline-solid forced-colors:peer-focus-visible:outline-2 forced-colors:peer-focus-visible:outline-offset-2 forced-colors:peer-focus-visible:outline-[Highlight]",
      isDisabled
        ? "forced-colors:border-2 forced-colors:border-[GrayText]"
        : isChecked
          ? "forced-colors:border-2 forced-colors:border-[Highlight]"
          : "forced-colors:border-2 forced-colors:border-[ButtonText]",
      TRACK_SIZE_CLASSES[size],
      SHELL_TONE_CLASSES[tone],
      glassClassName
    )

    const trackContent = (
      <div
        data-slot="glass-switch-track"
        data-state={state}
        data-tone={tone}
        data-disabled={isDisabled ? "" : undefined}
        className={cn(
          "flex size-full items-center rounded-full p-0.5 transition-colors duration-150 motion-reduce:transition-none",
          isDisabled
            ? "forced-colors:bg-[ButtonFace]"
            : isChecked
              ? "forced-colors:bg-[Highlight]"
              : "forced-colors:bg-[ButtonFace]",
          isChecked
            ? CHECKED_TRACK_CLASSES[tone]
            : UNCHECKED_TRACK_CLASSES[tone]
        )}
      >
        <span
          data-slot="glass-switch-thumb"
          data-state={state}
          data-disabled={isDisabled ? "" : undefined}
          className={cn(
            "pointer-events-none block rounded-full shadow-xs transition-transform duration-150 motion-reduce:transition-none",
            isDisabled
              ? "forced-colors:bg-[GrayText]"
              : isChecked
                ? "forced-colors:bg-[HighlightText]"
                : "forced-colors:bg-[ButtonText]",
            THUMB_SIZE_CLASSES[size],
            isChecked ? THUMB_TRANSLATE_CLASSES[size] : "translate-x-0",
            isChecked
              ? CHECKED_THUMB_CLASSES[tone]
              : UNCHECKED_THUMB_CLASSES[tone],
            thumbClassName
          )}
        />
      </div>
    )

    return (
      <div
        data-slot="glass-switch-wrapper"
        data-state={state}
        data-tone={tone}
        data-disabled={isDisabled ? "" : undefined}
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center align-middle",
          touchTarget && "min-h-11 min-w-11",
          isDisabled && "opacity-50 forced-colors:opacity-100",
          className
        )}
      >
        <button
          ref={ref}
          type="button"
          role="switch"
          aria-checked={isChecked}
          aria-disabled={isDisabled ? true : ariaDisabled}
          aria-required={required ? true : ariaRequired}
          disabled={disabled}
          data-slot="glass-switch"
          data-state={state}
          data-tone={tone}
          data-disabled={isDisabled ? "" : undefined}
          data-staged={staged ? "true" : undefined}
          onClickCapture={handleClickCapture}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          className="peer absolute inset-0 z-20 cursor-pointer appearance-none rounded-full border-0 bg-transparent p-0 outline-none data-[disabled]:cursor-not-allowed forced-colors:border-0 forced-colors:bg-transparent"
          {...props}
        />

        {staged ? (
          <div
            aria-hidden="true"
            data-glass-face=""
            data-slot="glass"
            data-glass-primitive="switch"
            data-state={state}
            data-tone={tone}
            data-disabled={isDisabled ? "" : undefined}
            data-staged="true"
            className={cn(
              "relative overflow-hidden backdrop-blur-md [[data-glass-stage=active]_&]:backdrop-blur-none",
              trackShellClasses
            )}
          >
            {trackContent}
          </div>
        ) : (
          <Glass
            {...settings}
            aria-hidden="true"
            data-glass-primitive="switch"
            data-state={state}
            data-tone={tone}
            data-disabled={isDisabled ? "" : undefined}
            className={cn(
              "data-[glass-fallback=true]:backdrop-blur-md",
              trackShellClasses
            )}
          >
            {trackContent}
          </Glass>
        )}

        {name ? (
          <input
            type="hidden"
            name={name}
            value={value}
            form={form}
            disabled={!isChecked || isDisabled}
          />
        ) : null}
      </div>
    )
  }
)
GlassSwitch.displayName = "GlassSwitch"
