"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { Slot } from "@radix-ui/react-slot"

import { cn } from "@/lib/utils"

import { mergeGlassSettings, type GlassSettings } from "./glass/defaults"
import { Glass } from "./glass/glass"

export const GLASS_TOOLTIP_DEFAULTS = {
  ior: 1.7,
  chromatic: 0.06,
  edgeWidth: 10,
  specPower: 48,
  specIntensity: 0.85,
  fresnelIntensity: 0.95,
  blur: 1.0,
  split: 0.08,
  splitAngle: 130,
  falloff: 24,
} as const satisfies GlassSettings

export type GlassTooltipTone = "dark" | "light" | "surface"
export type GlassTooltipSide = "top" | "right" | "bottom" | "left"
export type GlassTooltipAlign = "start" | "center" | "end"
export type GlassTooltipBackdrop = "auto" | "scene" | "capture"

const SHELL_TONE_CLASSES: Record<GlassTooltipTone, string> = {
  dark: "border border-white/25 forced-colors:border-2 forced-colors:border-[CanvasText]",
  light: "border border-slate-900/20 forced-colors:border-2 forced-colors:border-[CanvasText]",
  surface: "border border-border/85 forced-colors:border-2 forced-colors:border-[CanvasText]",
}

const SURFACE_TONE_CLASSES: Record<GlassTooltipTone, string> = {
  dark: "bg-black/82 text-white forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]",
  light: "bg-white/92 text-slate-900 forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]",
  surface: "bg-card/96 text-card-foreground forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]",
}

const HOVER_CLOSE_DELAY_MS = 120
const TOUCH_FOCUS_SUPPRESS_MS = 600

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

function composeRefs<T>(
  ...refs: Array<React.Ref<T> | undefined>
): React.RefCallback<T> {
  return (node: T | null) => {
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
        ;(candidate as React.MutableRefObject<T | null>).current = node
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
            ;(candidate as React.MutableRefObject<T | null>).current = null
          }
        }
      }
    }
  }
}

function mergeAriaDescribedBy(
  ...values: Array<string | undefined>
): string | undefined {
  const seen = new Set<string>()
  for (const entry of values) {
    if (!entry) continue
    for (const token of entry.split(/\s+/)) {
      if (token) seen.add(token)
    }
  }
  return seen.size > 0 ? Array.from(seen).join(" ") : undefined
}

type RectLike = {
  left: number
  top: number
  right: number
  bottom: number
  width: number
  height: number
}

function hasVisibleSceneImage(targetRect: RectLike | null) {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return false
  }
  const scenes = document.querySelectorAll<HTMLImageElement>(
    "img[data-glass-scene]"
  )
  if (scenes.length === 0) return false

  const effectiveRect =
    targetRect && targetRect.width >= 1 && targetRect.height >= 1
      ? targetRect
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
      rect.bottom > effectiveRect.top &&
      rect.top < effectiveRect.bottom &&
      rect.right > effectiveRect.left &&
      rect.left < effectiveRect.right
    ) {
      return true
    }
  }
  return false
}

function computeTooltipPosition(
  triggerRect: DOMRect,
  contentRect: DOMRect,
  side: GlassTooltipSide,
  align: GlassTooltipAlign,
  sideOffset: number,
  collisionPadding: number
): { top: number; left: number; side: GlassTooltipSide; rect: RectLike } {
  const vw = typeof window !== "undefined" ? window.innerWidth : 1024
  const vh = typeof window !== "undefined" ? window.innerHeight : 768
  const cw =
    Number.isFinite(contentRect.width) && contentRect.width > 0
      ? contentRect.width
      : 160
  const ch =
    Number.isFinite(contentRect.height) && contentRect.height > 0
      ? contentRect.height
      : 36

  const spaceTop = triggerRect.top - collisionPadding
  const spaceBottom = vh - triggerRect.bottom - collisionPadding
  const spaceLeft = triggerRect.left - collisionPadding
  const spaceRight = vw - triggerRect.right - collisionPadding

  let resolvedSide = side
  if (side === "top" && spaceTop < ch + sideOffset && spaceBottom > spaceTop) {
    resolvedSide = "bottom"
  } else if (
    side === "bottom" &&
    spaceBottom < ch + sideOffset &&
    spaceTop > spaceBottom
  ) {
    resolvedSide = "top"
  } else if (
    side === "right" &&
    spaceRight < cw + sideOffset &&
    spaceLeft > spaceRight
  ) {
    resolvedSide = "left"
  } else if (
    side === "left" &&
    spaceLeft < cw + sideOffset &&
    spaceRight > spaceLeft
  ) {
    resolvedSide = "right"
  }

  let top = collisionPadding
  let left = collisionPadding

  if (resolvedSide === "top" || resolvedSide === "bottom") {
    top =
      resolvedSide === "top"
        ? triggerRect.top - ch - sideOffset
        : triggerRect.bottom + sideOffset
    if (align === "start") {
      left = triggerRect.left
    } else if (align === "end") {
      left = triggerRect.right - cw
    } else {
      left = triggerRect.left + (triggerRect.width - cw) / 2
    }
  } else {
    left =
      resolvedSide === "right"
        ? triggerRect.right + sideOffset
        : triggerRect.left - cw - sideOffset
    if (align === "start") {
      top = triggerRect.top
    } else if (align === "end") {
      top = triggerRect.bottom - ch
    } else {
      top = triggerRect.top + (triggerRect.height - ch) / 2
    }
  }

  const maxLeft = Math.max(collisionPadding, vw - cw - collisionPadding)
  const maxTop = Math.max(collisionPadding, vh - ch - collisionPadding)
  const clampedLeft = Math.round(Math.min(Math.max(left, collisionPadding), maxLeft))
  const clampedTop = Math.round(Math.min(Math.max(top, collisionPadding), maxTop))

  return {
    top: Number.isFinite(clampedTop) ? clampedTop : collisionPadding,
    left: Number.isFinite(clampedLeft) ? clampedLeft : collisionPadding,
    side: resolvedSide,
    rect: {
      left: clampedLeft,
      top: clampedTop,
      right: clampedLeft + cw,
      bottom: clampedTop + ch,
      width: cw,
      height: ch,
    },
  }
}

type GlassTooltipProviderContextValue = {
  delayDuration: number
}

const GlassTooltipProviderContext =
  React.createContext<GlassTooltipProviderContextValue>({
    delayDuration: 250,
  })

export type GlassTooltipProviderProps = {
  delayDuration?: number
  children?: React.ReactNode
}

export function GlassTooltipProvider({
  delayDuration = 250,
  children,
}: GlassTooltipProviderProps) {
  const value = React.useMemo(() => ({ delayDuration }), [delayDuration])
  return (
    <GlassTooltipProviderContext.Provider value={value}>
      {children}
    </GlassTooltipProviderContext.Provider>
  )
}

type GlassTooltipContextValue = {
  open: boolean
  tooltipId: string
  triggerRef: React.MutableRefObject<HTMLElement | null>
  contentRef: React.MutableRefObject<HTMLDivElement | null>
  openImmediate: (byFocus?: boolean) => void
  scheduleOpen: () => void
  scheduleClose: () => void
  closeImmediate: () => void
  cancelTimers: () => void
  markTouchPointer: () => void
  wasRecentTouch: () => boolean
}

const GlassTooltipContext =
  React.createContext<GlassTooltipContextValue | null>(null)

function useGlassTooltipContext(componentName: string): GlassTooltipContextValue {
  const ctx = React.useContext(GlassTooltipContext)
  if (!ctx) {
    throw new Error(`${componentName} must be used within <GlassTooltip>.`)
  }
  return ctx
}

export type GlassTooltipProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  delayDuration?: number
  children?: React.ReactNode
}

export function GlassTooltip({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  delayDuration: propDelayDuration,
  children,
}: GlassTooltipProps) {
  const provider = React.useContext(GlassTooltipProviderContext)
  const delayDuration = propDelayDuration ?? provider.delayDuration
  const reactId = React.useId()
  const tooltipId = `glass-tooltip-${reactId}`

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const openTimerRef = React.useRef<number | null>(null)
  const closeTimerRef = React.useRef<number | null>(null)
  const lastTouchTimeRef = React.useRef<number>(0)
  const openedByFocusRef = React.useRef<boolean>(false)

  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  const openRef = React.useRef(open)
  openRef.current = open

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (next === openRef.current) return
      openRef.current = next
      if (!isControlled) {
        setUncontrolledOpen(next)
      }
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  const cancelTimers = React.useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  React.useEffect(() => cancelTimers, [cancelTimers])

  const openImmediate = React.useCallback(
    (byFocus = false) => {
      cancelTimers()
      if (byFocus) {
        openedByFocusRef.current = true
      }
      setOpen(true)
    },
    [cancelTimers, setOpen]
  )

  const closeImmediate = React.useCallback(() => {
    cancelTimers()
    openedByFocusRef.current = false
    setOpen(false)
  }, [cancelTimers, setOpen])

  const scheduleOpen = React.useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    if (delayDuration <= 0) {
      openImmediate(false)
      return
    }
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current)
    }
    openTimerRef.current = window.setTimeout(() => {
      openTimerRef.current = null
      setOpen(true)
    }, delayDuration)
  }, [delayDuration, openImmediate, setOpen])

  const scheduleClose = React.useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    // WCAG 1.4.13 Persistence: keep focus-opened tooltip open while trigger retains focus
    if (
      openedByFocusRef.current &&
      typeof document !== "undefined" &&
      document.activeElement === triggerRef.current
    ) {
      return
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
    }
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null
      if (
        openedByFocusRef.current &&
        typeof document !== "undefined" &&
        document.activeElement === triggerRef.current
      ) {
        return
      }
      openedByFocusRef.current = false
      setOpen(false)
    }, HOVER_CLOSE_DELAY_MS)
  }, [setOpen])

  const markTouchPointer = React.useCallback(() => {
    lastTouchTimeRef.current = Date.now()
  }, [])

  const wasRecentTouch = React.useCallback(() => {
    return Date.now() - lastTouchTimeRef.current < TOUCH_FOCUS_SUPPRESS_MS
  }, [])

  const contextValue = React.useMemo<GlassTooltipContextValue>(
    () => ({
      open,
      tooltipId,
      triggerRef,
      contentRef,
      openImmediate,
      scheduleOpen,
      scheduleClose,
      closeImmediate,
      cancelTimers,
      markTouchPointer,
      wasRecentTouch,
    }),
    [
      open,
      tooltipId,
      openImmediate,
      scheduleOpen,
      scheduleClose,
      closeImmediate,
      cancelTimers,
      markTouchPointer,
      wasRecentTouch,
    ]
  )

  return (
    <GlassTooltipContext.Provider value={contextValue}>
      {children}
    </GlassTooltipContext.Provider>
  )
}

export type GlassTooltipTriggerProps =
  React.ComponentPropsWithoutRef<"button"> & {
    asChild?: boolean
  }

export const GlassTooltipTrigger = React.forwardRef<
  HTMLButtonElement,
  GlassTooltipTriggerProps
>(function GlassTooltipTrigger(
  {
    asChild = false,
    type = "button",
    children,
    onPointerEnter,
    onPointerLeave,
    onPointerDown,
    onPointerCancel,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    onClick,
    "aria-describedby": ariaDescribedBy,
    ...props
  },
  forwardedRef
) {
  const {
    open,
    tooltipId,
    triggerRef,
    openImmediate,
    scheduleOpen,
    scheduleClose,
    closeImmediate,
    markTouchPointer,
    wasRecentTouch,
  } = useGlassTooltipContext("GlassTooltipTrigger")

  const refCallback = React.useMemo(
    () =>
      composeRefs<HTMLButtonElement>(
        forwardedRef,
        triggerRef as React.MutableRefObject<HTMLButtonElement | null>
      ),
    [forwardedRef, triggerRef]
  )

  const handlePointerEnter: React.PointerEventHandler<HTMLButtonElement> = (
    event
  ) => {
    onPointerEnter?.(event)
    if (event.pointerType === "touch") return
    scheduleOpen()
  }

  const handlePointerLeave: React.PointerEventHandler<HTMLButtonElement> = (
    event
  ) => {
    onPointerLeave?.(event)
    if (event.pointerType === "touch") return
    scheduleClose()
  }

  const handleMouseEnter: React.MouseEventHandler<HTMLButtonElement> = (
    event
  ) => {
    onMouseEnter?.(event)
    if (wasRecentTouch()) return
    scheduleOpen()
  }

  const handleMouseLeave: React.MouseEventHandler<HTMLButtonElement> = (
    event
  ) => {
    onMouseLeave?.(event)
    scheduleClose()
  }

  const suppressNextFocusRef = React.useRef(false)
  const lastPointerDownTimeRef = React.useRef(0)

  const handlePointerDown: React.PointerEventHandler<HTMLButtonElement> = (
    event
  ) => {
    onPointerDown?.(event)
    suppressNextFocusRef.current = true
    lastPointerDownTimeRef.current = Date.now()
    if (event.pointerType === "touch") {
      markTouchPointer()
    }
    closeImmediate()
  }

  const handlePointerCancel: React.PointerEventHandler<HTMLButtonElement> = (
    event
  ) => {
    onPointerCancel?.(event)
    suppressNextFocusRef.current = false
  }

  const handleFocus: React.FocusEventHandler<HTMLButtonElement> = (event) => {
    onFocus?.(event)
    if (suppressNextFocusRef.current) {
      if (Date.now() - lastPointerDownTimeRef.current < TOUCH_FOCUS_SUPPRESS_MS) {
        return
      }
      suppressNextFocusRef.current = false
    }
    if (wasRecentTouch()) return
    openImmediate(true)
  }

  const handleBlur: React.FocusEventHandler<HTMLButtonElement> = (event) => {
    onBlur?.(event)
    suppressNextFocusRef.current = false
    closeImmediate()
  }

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    onClick?.(event)
    suppressNextFocusRef.current = false
    closeImmediate()
  }

  const childDescribedBy =
    asChild && React.isValidElement<{ "aria-describedby"?: string }>(children)
      ? children.props["aria-describedby"]
      : undefined

  const mergedDescribedBy = mergeAriaDescribedBy(
    ariaDescribedBy,
    childDescribedBy,
    open ? tooltipId : undefined
  )

  const sharedProps = {
    ref: refCallback,
    "data-slot": "glass-tooltip-trigger",
    "data-state": open ? "open" : "closed",
    "aria-describedby": mergedDescribedBy,
    onPointerEnter: handlePointerEnter,
    onPointerLeave: handlePointerLeave,
    onPointerDown: handlePointerDown,
    onPointerCancel: handlePointerCancel,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    onFocus: handleFocus,
    onBlur: handleBlur,
    onClick: handleClick,
    ...props,
  }

  if (asChild && React.isValidElement<{ "aria-describedby"?: string }>(children)) {
    const clonedChild = React.cloneElement(children, {
      "aria-describedby": mergedDescribedBy,
    })
    return <Slot {...sharedProps}>{clonedChild}</Slot>
  }

  return (
    <button type={type} {...sharedProps}>
      {children}
    </button>
  )
})
GlassTooltipTrigger.displayName = "GlassTooltipTrigger"

export type GlassTooltipContentProps = Omit<
  React.ComponentPropsWithoutRef<"div">,
  "role"
> & {
  tone?: GlassTooltipTone
  side?: GlassTooltipSide
  align?: GlassTooltipAlign
  sideOffset?: number
  collisionPadding?: number
  backdrop?: GlassTooltipBackdrop
  container?: HTMLElement | null
  glass?: Partial<GlassSettings>
  glassClassName?: string
}

export const GlassTooltipContent = React.forwardRef<
  HTMLDivElement,
  GlassTooltipContentProps
>(function GlassTooltipContent(
  {
    className,
    glassClassName,
    children,
    tone = "dark",
    side = "top",
    align = "center",
    sideOffset = 8,
    collisionPadding = 12,
    backdrop = "auto",
    container,
    glass,
    style,
    ...props
  },
  forwardedRef
) {
  const {
    open,
    tooltipId,
    triggerRef,
    contentRef,
    cancelTimers,
    scheduleClose,
    closeImmediate,
  } = useGlassTooltipContext("GlassTooltipContent")

  const [mounted, setMounted] = React.useState(false)
  const [portalTarget, setPortalTarget] = React.useState<HTMLElement | null>(
    null
  )
  const [position, setPosition] = React.useState<{
    top: number
    left: number
    side: GlassTooltipSide
  }>({ top: collisionPadding, left: collisionPadding, side })
  const [autoScene, setAutoScene] = React.useState(false)

  const settings = mergeGlassSettings(GLASS_TOOLTIP_DEFAULTS, glass)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  useIsomorphicLayoutEffect(() => {
    if (!open || !mounted) return
    const host =
      container ??
      triggerRef.current?.closest<HTMLElement>(
        '[role="dialog"], [data-slot="glass-popover-content"]'
      ) ??
      document.body
    setPortalTarget(host)
  }, [open, mounted, container, triggerRef])

  const updatePosition = React.useCallback(() => {
    const triggerEl = triggerRef.current
    const contentEl = contentRef.current
    if (!triggerEl || !contentEl) return

    const computed = computeTooltipPosition(
      triggerEl.getBoundingClientRect(),
      contentEl.getBoundingClientRect(),
      side,
      align,
      sideOffset,
      collisionPadding
    )

    setPosition((prev) =>
      prev.top === computed.top &&
      prev.left === computed.left &&
      prev.side === computed.side
        ? prev
        : { top: computed.top, left: computed.left, side: computed.side }
    )

    if (backdrop === "auto") {
      setAutoScene(hasVisibleSceneImage(computed.rect))
    } else {
      setAutoScene(false)
    }
  }, [triggerRef, contentRef, side, align, sideOffset, collisionPadding, backdrop])

  useIsomorphicLayoutEffect(() => {
    if (!open || !mounted || !portalTarget) return
    updatePosition()

    const handleScroll = () => updatePosition()
    const handleResize = () => updatePosition()

    window.addEventListener("scroll", handleScroll, {
      capture: true,
      passive: true,
    })
    window.addEventListener("resize", handleResize, { passive: true })
    return () => {
      window.removeEventListener("scroll", handleScroll, true)
      window.removeEventListener("resize", handleResize)
    }
  }, [open, mounted, portalTarget, updatePosition])

  // Window-capture Escape dismiss without moving focus (WCAG 1.4.13 Dismissible)
  React.useEffect(() => {
    if (!open || !mounted || !portalTarget) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      if (event.isComposing || event.keyCode === 229 || event.defaultPrevented) {
        return
      }
      event.preventDefault()
      event.stopPropagation()
      closeImmediate()
    }

    window.addEventListener("keydown", handleKeyDown, { capture: true })
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true)
    }
  }, [open, mounted, portalTarget, closeImmediate])

  // WCAG 1.4.13 Hoverable: keep tooltip open while pointer rests on tooltip surface
  React.useEffect(() => {
    if (!open || !mounted || !portalTarget) return
    const node = contentRef.current
    if (!node) return

    const handleEnter = () => cancelTimers()
    const handleLeave = () => scheduleClose()

    node.addEventListener("pointerenter", handleEnter)
    node.addEventListener("pointerleave", handleLeave)
    node.addEventListener("mouseenter", handleEnter)
    node.addEventListener("mouseleave", handleLeave)
    return () => {
      node.removeEventListener("pointerenter", handleEnter)
      node.removeEventListener("pointerleave", handleLeave)
      node.removeEventListener("mouseenter", handleEnter)
      node.removeEventListener("mouseleave", handleLeave)
    }
  }, [open, mounted, portalTarget, contentRef, cancelTimers, scheduleClose])

  const refCallback = React.useMemo(
    () => composeRefs<HTMLDivElement>(forwardedRef, contentRef),
    [forwardedRef, contentRef]
  )

  if (!open || !mounted || !portalTarget) {
    return null
  }

  const useScene = backdrop === "scene" || (backdrop === "auto" && autoScene)
  const sceneAncestor = portalTarget.closest<HTMLElement>("[data-glass-over-scene]")
  const needsSceneOptOut = Boolean(
    sceneAncestor && sceneAncestor.getAttribute("data-glass-over-scene") !== "false"
  )

  return createPortal(
    <div
      ref={refCallback}
      id={tooltipId}
      role="tooltip"
      data-slot="glass-tooltip-content"
      data-state="open"
      data-side={position.side}
      data-align={align}
      data-tone={tone}
      data-glass-ignore=""
      data-glass-over-scene={
        useScene ? "" : needsSceneOptOut ? "false" : undefined
      }
      style={{
        position: "fixed",
        top: `${position.top}px`,
        left: `${position.left}px`,
        ...style,
      }}
      className={cn(
        "pointer-events-auto z-[70] max-w-[min(20rem,calc(100vw-1.5rem))] transition-opacity duration-150 motion-reduce:transition-none motion-reduce:animate-none",
        className
      )}
      {...props}
    >
      <Glass
        {...settings}
        data-glass-primitive="tooltip"
        data-tone={tone}
        className={cn(
          "rounded-xl bg-transparent shadow-[0_14px_36px_-8px_rgba(0,0,0,0.58)] data-[glass-fallback=true]:backdrop-blur-md",
          SHELL_TONE_CLASSES[tone],
          glassClassName
        )}
      >
        <div
          data-slot="glass-tooltip-surface"
          data-tone={tone}
          className={cn(
            "rounded-xl px-3 py-1.5 font-sans text-[12px] font-medium leading-snug",
            SURFACE_TONE_CLASSES[tone]
          )}
        >
          {children}
        </div>
      </Glass>
    </div>,
    portalTarget
  )
})
GlassTooltipContent.displayName = "GlassTooltipContent"
