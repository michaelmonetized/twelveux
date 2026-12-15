"use client"

import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

import { mergeGlassSettings, type GlassSettings } from "./glass/defaults"
import { Glass } from "./glass/glass"

export const GLASS_DIALOG_DEFAULTS = {
  ior: 1.85,
  chromatic: 0.09,
  edgeWidth: 56,
  specPower: 52,
  specIntensity: 0.85,
  fresnelIntensity: 1.1,
  blur: 2.6,
  split: 0.08,
  splitAngle: 130,
  falloff: 110,
} as const satisfies GlassSettings

export type GlassDialogTone = "dark" | "light" | "surface" | "clear"
export type GlassDialogSize = "sm" | "default" | "lg" | "xl"
export type GlassDialogBackdrop = "auto" | "scene" | "capture"

const SHELL_TONE_CLASSES: Record<GlassDialogTone, string> = {
  dark: "border border-white/25 forced-colors:border-2 forced-colors:border-[CanvasText]",
  light: "border border-white/70 forced-colors:border-2 forced-colors:border-[CanvasText]",
  surface: "border border-border/80 forced-colors:border-2 forced-colors:border-[CanvasText]",
  clear: "border border-white/30 forced-colors:border-2 forced-colors:border-[CanvasText]",
}

const SURFACE_TONE_CLASSES: Record<GlassDialogTone, string> = {
  dark: "bg-black/65 text-white",
  light: "bg-white/85 text-slate-900",
  surface: "bg-card/92 text-card-foreground",
  clear: "bg-black/40 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]",
}

const SIZE_CLASSES: Record<GlassDialogSize, string> = {
  sm: "max-w-sm",
  default: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

function hasVisibleSceneImage() {
  if (typeof document === "undefined" || typeof window === "undefined") return false
  const scenes = document.querySelectorAll<HTMLImageElement>("img[data-glass-scene]")
  for (let i = scenes.length - 1; i >= 0; i--) {
    const img = scenes[i]
    if (!img) continue
    const rect = img.getBoundingClientRect()
    if (
      rect.width >= 1 &&
      rect.height >= 1 &&
      rect.bottom > 0 &&
      rect.top < window.innerHeight &&
      rect.right > 0 &&
      rect.left < window.innerWidth
    ) {
      return true
    }
  }
  return false
}

export function GlassDialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="glass-dialog" {...props} />
}

export function GlassDialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="glass-dialog-trigger" {...props} />
}

export function GlassDialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="glass-dialog-portal" {...props} />
}

export function GlassDialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="glass-dialog-close" {...props} />
}

export function GlassDialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="glass-dialog-overlay"
      data-glass-ignore=""
      className={cn(
        "fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] transition-opacity duration-150 motion-reduce:animate-none motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

export type GlassDialogContentProps = Omit<
  React.ComponentProps<typeof DialogPrimitive.Content>,
  "asChild"
> & {
  tone?: GlassDialogTone
  size?: GlassDialogSize
  showCloseButton?: boolean
  closeLabel?: string
  backdrop?: GlassDialogBackdrop
  container?: HTMLElement | null
  overlayClassName?: string
  glassClassName?: string
  glass?: Partial<GlassSettings>
}

type GlassDialogPortalContentProps = Omit<GlassDialogContentProps, "container">

function GlassDialogPortalContent({
  ref,
  className,
  glassClassName,
  overlayClassName,
  children,
  tone = "dark",
  size = "default",
  showCloseButton = true,
  closeLabel = "Close dialog",
  backdrop = "auto",
  glass,
  ...props
}: GlassDialogPortalContentProps) {
  const [autoScene, setAutoScene] = React.useState(false)
  const settings = mergeGlassSettings(GLASS_DIALOG_DEFAULTS, glass)

  useIsomorphicLayoutEffect(() => {
    if (backdrop !== "auto") {
      setAutoScene(false)
      return
    }
    setAutoScene(hasVisibleSceneImage())
  }, [backdrop])

  const useScene = backdrop === "scene" || (backdrop === "auto" && autoScene)

  const setContentRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (typeof ref === "function") {
        const cleanup = ref(node)
        if (typeof cleanup === "function") {
          return cleanup
        }
      } else if (ref) {
        ref.current = node
      }
    },
    [ref]
  )

  return (
    <>
      <GlassDialogOverlay className={overlayClassName} />
      <div
        data-slot="glass-dialog-positioner"
        data-glass-ignore=""
        className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <DialogPrimitive.Content
          ref={setContentRef}
          data-slot="glass-dialog-content"
          data-tone={tone}
          data-glass-ignore=""
          data-glass-over-scene={useScene ? "" : undefined}
          className={cn(
            "pointer-events-auto w-full outline-none transition-opacity duration-150 motion-reduce:animate-none motion-reduce:transition-none",
            SIZE_CLASSES[size]
          )}
          {...props}
        >
          <Glass
            {...settings}
            data-glass-primitive="dialog"
            data-tone={tone}
            className={cn(
              "max-h-[calc(100dvh-2rem)] rounded-[28px] bg-transparent shadow-[0_28px_72px_-12px_rgba(0,0,0,0.6)] data-[glass-fallback=true]:backdrop-blur-md",
              SHELL_TONE_CLASSES[tone],
              glassClassName
            )}
          >
            <div
              data-slot="glass-dialog-surface"
              data-tone={tone}
              className={cn(
                "relative flex max-h-[calc(100dvh-2rem)] flex-col",
                SURFACE_TONE_CLASSES[tone]
              )}
            >
              {showCloseButton ? (
                <DialogPrimitive.Close
                  type="button"
                  aria-label={closeLabel}
                  className="absolute right-3.5 top-3.5 z-20 inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-current/20 bg-current/10 text-current/90 transition-colors hover:bg-current/20 hover:text-current focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current motion-reduce:transition-none forced-colors:border-[ButtonText] forced-colors:focus-visible:outline-[Highlight]"
                >
                  <X className="size-4" aria-hidden="true" />
                  <span className="sr-only">{closeLabel}</span>
                </DialogPrimitive.Close>
              ) : null}
              <div
                data-slot="glass-dialog-body"
                className={cn(
                  "flex flex-col gap-4 overflow-y-auto overscroll-contain p-5 sm:p-6",
                  className
                )}
              >
                {children}
              </div>
            </div>
          </Glass>
        </DialogPrimitive.Content>
      </div>
    </>
  )
}

export function GlassDialogContent({
  container,
  ...props
}: GlassDialogContentProps) {
  return (
    <GlassDialogPortal container={container}>
      <GlassDialogPortalContent {...props} />
    </GlassDialogPortal>
  )
}

export function GlassDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-dialog-header"
      className={cn("flex flex-col gap-1.5 pr-12 text-left", className)}
      {...props}
    />
  )
}

export function GlassDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="glass-dialog-title"
      className={cn(
        "font-sans text-[20px] font-semibold leading-snug tracking-tight",
        className
      )}
      {...props}
    />
  )
}

export function GlassDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="glass-dialog-description"
      className={cn(
        "font-sans text-[14px] leading-relaxed text-current/90",
        className
      )}
      {...props}
    />
  )
}

export function GlassDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-dialog-footer"
      className={cn(
        "mt-1 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}
