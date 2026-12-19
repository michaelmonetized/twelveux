"use client"

import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

import { mergeGlassSettings, type GlassSettings } from "./glass/defaults"
import { Glass } from "./glass/glass"

export const GLASS_SHEET_DEFAULTS = {
  ior: 1.85,
  chromatic: 0.08,
  edgeWidth: 48,
  specPower: 52,
  specIntensity: 0.85,
  fresnelIntensity: 1.1,
  blur: 2.6,
  split: 0.08,
  splitAngle: 130,
  falloff: 104,
} as const satisfies GlassSettings

export type GlassSheetSide = "right" | "left" | "top" | "bottom"
export type GlassSheetTone = "dark" | "light" | "surface" | "clear"
export type GlassSheetSize = "sm" | "default" | "lg"
export type GlassSheetBackdrop = "auto" | "scene" | "capture"

const SHELL_TONE_CLASSES: Record<GlassSheetTone, string> = {
  dark: "border border-white/25 forced-colors:border-2 forced-colors:border-[CanvasText]",
  light: "border border-white/70 forced-colors:border-2 forced-colors:border-[CanvasText]",
  surface: "border border-border/80 forced-colors:border-2 forced-colors:border-[CanvasText]",
  clear: "border border-white/30 forced-colors:border-2 forced-colors:border-[CanvasText]",
}

const SURFACE_TONE_CLASSES: Record<GlassSheetTone, string> = {
  dark: "bg-black/68 text-white",
  light: "bg-white/88 text-slate-900",
  surface: "bg-card/94 text-card-foreground",
  clear: "bg-black/42 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]",
}

const POSITIONER_SIDE_CLASSES: Record<GlassSheetSide, string> = {
  right: "items-stretch justify-end",
  left: "items-stretch justify-start",
  top: "items-start justify-center",
  bottom: "items-end justify-center",
}

const HORIZONTAL_WIDTH_CLASSES: Record<GlassSheetSize, string> = {
  sm: "max-w-xs",
  default: "max-w-sm",
  lg: "max-w-lg",
}

const VERTICAL_HEIGHT_CLASSES: Record<GlassSheetSize, string> = {
  sm: "max-h-[45dvh]",
  default: "max-h-[65dvh]",
  lg: "max-h-[85dvh]",
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

function hasVisibleSceneImage(targetNode: HTMLElement | null) {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return false
  }
  const scenes = document.querySelectorAll<HTMLImageElement>(
    "img[data-glass-scene]"
  )
  if (scenes.length === 0) return false

  const rawRect = targetNode?.getBoundingClientRect()
  const targetHasArea =
    Boolean(rawRect) && rawRect!.width >= 1 && rawRect!.height >= 1
  const targetRect = targetHasArea
    ? rawRect!
    : {
        left: 0,
        top: 0,
        right: window.innerWidth,
        bottom: window.innerHeight,
      }

  for (let i = scenes.length - 1; i >= 0; i--) {
    const img = scenes[i]
    if (!img) continue
    const rect = img.getBoundingClientRect()
    if (
      rect.width >= 1 &&
      rect.height >= 1 &&
      rect.bottom > targetRect.top &&
      rect.top < targetRect.bottom &&
      rect.right > targetRect.left &&
      rect.left < targetRect.right
    ) {
      return true
    }
  }
  return false
}

export function GlassSheet({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="glass-sheet" {...props} />
}

export function GlassSheetTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="glass-sheet-trigger" {...props} />
}

export function GlassSheetPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="glass-sheet-portal" {...props} />
}

export function GlassSheetClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="glass-sheet-close" {...props} />
}

export function GlassSheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="glass-sheet-overlay"
      data-glass-ignore=""
      className={cn(
        "fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] transition-opacity duration-150 motion-reduce:animate-none motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

export type GlassSheetContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
  "asChild"
> & {
  side?: GlassSheetSide
  tone?: GlassSheetTone
  size?: GlassSheetSize
  showCloseButton?: boolean
  closeLabel?: string
  backdrop?: GlassSheetBackdrop
  container?: HTMLElement | null
  overlayClassName?: string
  glassClassName?: string
  glass?: Partial<GlassSettings>
}

type GlassSheetPortalContentProps = Omit<GlassSheetContentProps, "container"> & {
  forwardedRef?: React.Ref<HTMLDivElement>
}

const GlassSheetPortalContent = React.forwardRef<
  HTMLDivElement,
  GlassSheetPortalContentProps
>(function GlassSheetPortalContent(
  {
    forwardedRef,
    className,
    glassClassName,
    overlayClassName,
    children,
    side = "right",
    tone = "dark",
    size = "default",
    showCloseButton = true,
    closeLabel = "Close sheet",
    backdrop = "auto",
    glass,
    ...props
  },
  portalRef
) {
  const contentNodeRef = React.useRef<HTMLDivElement | null>(null)
  const [autoScene, setAutoScene] = React.useState(false)
  const settings = mergeGlassSettings(GLASS_SHEET_DEFAULTS, glass)

  useIsomorphicLayoutEffect(() => {
    if (backdrop !== "auto") {
      setAutoScene(false)
      return
    }
    setAutoScene(hasVisibleSceneImage(contentNodeRef.current))
  }, [backdrop, side, size])

  const useScene = backdrop === "scene" || (backdrop === "auto" && autoScene)
  const isVerticalAxis = side === "top" || side === "bottom"

  const setContentRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      const refs: Array<React.Ref<HTMLDivElement> | undefined> = [
        contentNodeRef,
        forwardedRef,
        portalRef,
      ]
      const cleanups: Array<(() => void) | undefined> = []
      let hasCleanup = false

      for (const candidate of refs) {
        if (typeof candidate === "function") {
          const cleanup = candidate(node)
          if (typeof cleanup === "function") {
            hasCleanup = true
            cleanups.push(cleanup)
          } else {
            cleanups.push(undefined)
          }
        } else if (candidate) {
          candidate.current = node
          cleanups.push(undefined)
        } else {
          cleanups.push(undefined)
        }
      }

      if (hasCleanup) {
        return () => {
          for (let i = 0; i < refs.length; i++) {
            const cleanup = cleanups[i]
            const candidate = refs[i]
            if (cleanup) {
              cleanup()
            } else if (typeof candidate === "function") {
              candidate(null)
            } else if (candidate) {
              candidate.current = null
            }
          }
        }
      }
    },
    [forwardedRef, portalRef]
  )

  return (
    <>
      <GlassSheetOverlay className={overlayClassName} />
      <div
        data-slot="glass-sheet-positioner"
        data-side={side}
        data-glass-ignore=""
        className={cn(
          "pointer-events-none fixed inset-0 z-50 flex",
          "[--sheet-pad:0.5rem] sm:[--sheet-pad:0.75rem] pt-[max(var(--sheet-pad),env(safe-area-inset-top))] pb-[max(var(--sheet-pad),env(safe-area-inset-bottom))] pl-[max(var(--sheet-pad),env(safe-area-inset-left))] pr-[max(var(--sheet-pad),env(safe-area-inset-right))]",
          POSITIONER_SIDE_CLASSES[side]
        )}
      >
        <DialogPrimitive.Content
          {...props}
          ref={setContentRef}
          data-slot="glass-sheet-content"
          data-side={side}
          data-tone={tone}
          data-glass-ignore=""
          data-glass-over-scene={useScene ? "" : undefined}
          className={cn(
            "pointer-events-auto w-full outline-none transition-opacity duration-150 motion-reduce:animate-none motion-reduce:transition-none",
            isVerticalAxis
              ? cn("max-w-2xl", VERTICAL_HEIGHT_CLASSES[size])
              : cn("flex h-full min-h-0 flex-col", HORIZONTAL_WIDTH_CLASSES[size])
          )}
        >
          <Glass
            {...settings}
            data-glass-primitive="sheet"
            data-side={side}
            data-tone={tone}
            className={cn(
              "rounded-[24px] bg-transparent shadow-[0_28px_72px_-12px_rgba(0,0,0,0.62)] data-[glass-fallback=true]:backdrop-blur-md",
              isVerticalAxis
                ? VERTICAL_HEIGHT_CLASSES[size]
                : "h-full min-h-0 w-full",
              SHELL_TONE_CLASSES[tone],
              glassClassName
            )}
          >
            <div
              data-slot="glass-sheet-surface"
              data-side={side}
              data-tone={tone}
              className={cn(
                "relative flex min-h-0 flex-col",
                isVerticalAxis ? VERTICAL_HEIGHT_CLASSES[size] : "h-full",
                SURFACE_TONE_CLASSES[tone]
              )}
            >
              {showCloseButton ? (
                <DialogPrimitive.Close
                  type="button"
                  aria-label={closeLabel}
                  className="absolute right-3 top-3 z-20 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-current/20 bg-current/10 text-current/90 transition-colors hover:bg-current/20 hover:text-current focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current motion-reduce:transition-none forced-colors:border-[ButtonText] forced-colors:focus-visible:outline-[Highlight]"
                >
                  <X className="size-4" aria-hidden="true" />
                  <span className="sr-only">{closeLabel}</span>
                </DialogPrimitive.Close>
              ) : null}
              <div
                data-slot="glass-sheet-body"
                className={cn(
                  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain scroll-pt-16 p-5 sm:p-6",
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
})

export const GlassSheetContent = React.forwardRef<
  HTMLDivElement,
  GlassSheetContentProps
>(function GlassSheetContent({ container, ...props }, ref) {
  return (
    <GlassSheetPortal container={container}>
      <GlassSheetPortalContent forwardedRef={ref} {...props} />
    </GlassSheetPortal>
  )
})
GlassSheetContent.displayName = "GlassSheetContent"

export function GlassSheetHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-sheet-header"
      className={cn("flex flex-col gap-1.5 pr-14 text-left", className)}
      {...props}
    />
  )
}

export function GlassSheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="glass-sheet-title"
      className={cn(
        "font-sans text-[20px] font-semibold leading-snug tracking-tight",
        className
      )}
      {...props}
    />
  )
}

export function GlassSheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="glass-sheet-description"
      className={cn(
        "font-sans text-[14px] leading-relaxed text-current/90",
        className
      )}
      {...props}
    />
  )
}

export function GlassSheetFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-sheet-footer"
      className={cn(
        "mt-auto flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}
