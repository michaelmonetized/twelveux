"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { Slot } from "@radix-ui/react-slot"

import { cn } from "@/lib/utils"

import { mergeGlassSettings, type GlassSettings } from "./glass/defaults"
import { Glass } from "./glass/glass"

export const GLASS_POPOVER_DEFAULTS = {
  ior: 1.75,
  chromatic: 0.08,
  edgeWidth: 28,
  specPower: 50,
  specIntensity: 0.85,
  fresnelIntensity: 1.05,
  blur: 2.0,
  split: 0.08,
  splitAngle: 130,
  falloff: 72,
} as const satisfies GlassSettings

export type GlassPopoverTone = "dark" | "light" | "surface" | "clear"
export type GlassPopoverSide = "top" | "right" | "bottom" | "left"
export type GlassPopoverAlign = "start" | "center" | "end"
export type GlassPopoverBackdrop = "auto" | "scene" | "capture"

const SHELL_TONE_CLASSES: Record<GlassPopoverTone, string> = {
  dark: "border border-white/25 forced-colors:border-2 forced-colors:border-[CanvasText]",
  light: "border border-white/70 forced-colors:border-2 forced-colors:border-[CanvasText]",
  surface: "border border-border/85 forced-colors:border-2 forced-colors:border-[CanvasText]",
  clear: "border border-white/30 forced-colors:border-2 forced-colors:border-[CanvasText]",
}

const SURFACE_TONE_CLASSES: Record<GlassPopoverTone, string> = {
  dark: "bg-black/72 text-white",
  light: "bg-white/90 text-slate-900",
  surface: "bg-card/95 text-card-foreground",
  clear: "bg-black/45 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]",
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not([disabled]):not([aria-disabled='true'])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",")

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

function computeAnchoredPosition(
  triggerRect: DOMRect,
  contentRect: DOMRect,
  side: GlassPopoverSide,
  align: GlassPopoverAlign,
  sideOffset: number,
  collisionPadding: number
): { top: number; left: number; side: GlassPopoverSide; rect: RectLike } {
  const vw = typeof window !== "undefined" ? window.innerWidth : 1024
  const vh = typeof window !== "undefined" ? window.innerHeight : 768
  const cw = Number.isFinite(contentRect.width) && contentRect.width > 0 ? contentRect.width : 280
  const ch = Number.isFinite(contentRect.height) && contentRect.height > 0 ? contentRect.height : 120

  const spaceTop = triggerRect.top - collisionPadding
  const spaceBottom = vh - triggerRect.bottom - collisionPadding
  const spaceLeft = triggerRect.left - collisionPadding
  const spaceRight = vw - triggerRect.right - collisionPadding

  let resolvedSide = side
  if (side === "bottom" && spaceBottom < ch + sideOffset && spaceTop > spaceBottom) {
    resolvedSide = "top"
  } else if (side === "top" && spaceTop < ch + sideOffset && spaceBottom > spaceTop) {
    resolvedSide = "bottom"
  } else if (side === "right" && spaceRight < cw + sideOffset && spaceLeft > spaceRight) {
    resolvedSide = "left"
  } else if (side === "left" && spaceLeft < cw + sideOffset && spaceRight > spaceLeft) {
    resolvedSide = "right"
  }

  let top = collisionPadding
  let left = collisionPadding

  if (resolvedSide === "bottom" || resolvedSide === "top") {
    top =
      resolvedSide === "bottom"
        ? triggerRect.bottom + sideOffset
        : triggerRect.top - ch - sideOffset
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

type GlassPopoverContextValue = {
  open: boolean
  setOpen: (next: boolean) => void
  contentId: string
  triggerId: string
  setTriggerId: (id: string | null) => void
  triggerRef: React.MutableRefObject<HTMLElement | null>
  contentRef: React.MutableRefObject<HTMLDivElement | null>
  restoreFocusToTrigger: () => void
  closeAutoFocusRef: React.MutableRefObject<
    ((event: { defaultPrevented: boolean; preventDefault: () => void }) => void) | undefined
  >
}

const GlassPopoverContext = React.createContext<GlassPopoverContextValue | null>(
  null
)

function useGlassPopoverContext(componentName: string): GlassPopoverContextValue {
  const ctx = React.useContext(GlassPopoverContext)
  if (!ctx) {
    throw new Error(`${componentName} must be used within <GlassPopover>.`)
  }
  return ctx
}

export type GlassPopoverProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

export function GlassPopover({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: GlassPopoverProps) {
  const reactId = React.useId()
  const contentId = `glass-popover-content-${reactId}`
  const defaultTriggerId = `glass-popover-trigger-${reactId}`
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const [customTriggerId, setCustomTriggerId] = React.useState<string | null>(null)
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const closeAutoFocusRef = React.useRef<
    ((event: { defaultPrevented: boolean; preventDefault: () => void }) => void) | undefined
  >(undefined)

  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(next)
      }
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  const restoreFocusToTrigger = React.useCallback(() => {
    const syntheticEvent = {
      defaultPrevented: false,
      preventDefault() {
        this.defaultPrevented = true
      },
    }
    closeAutoFocusRef.current?.(syntheticEvent)
    if (!syntheticEvent.defaultPrevented) {
      triggerRef.current?.focus()
    }
  }, [])

  const contextValue = React.useMemo<GlassPopoverContextValue>(
    () => ({
      open,
      setOpen,
      contentId,
      triggerId: customTriggerId ?? defaultTriggerId,
      setTriggerId: setCustomTriggerId,
      triggerRef,
      contentRef,
      restoreFocusToTrigger,
      closeAutoFocusRef,
    }),
    [open, setOpen, contentId, customTriggerId, defaultTriggerId, restoreFocusToTrigger]
  )

  return (
    <GlassPopoverContext.Provider value={contextValue}>
      {children}
    </GlassPopoverContext.Provider>
  )
}

export type GlassPopoverTriggerProps =
  React.ComponentPropsWithoutRef<"button"> & {
    asChild?: boolean
  }

export const GlassPopoverTrigger = React.forwardRef<
  HTMLButtonElement,
  GlassPopoverTriggerProps
>(function GlassPopoverTrigger(
  {
    asChild = false,
    id,
    type = "button",
    disabled,
    onClick,
    "aria-disabled": ariaDisabled,
    ...props
  },
  forwardedRef
) {
  const { open, setOpen, contentId, triggerId, setTriggerId, triggerRef } =
    useGlassPopoverContext("GlassPopoverTrigger")

  const childId =
    asChild && React.isValidElement<{ id?: string }>(props.children)
      ? props.children.props.id
      : undefined
  const effectiveId = id ?? childId

  React.useEffect(() => {
    setTriggerId(effectiveId ?? null)
  }, [effectiveId, setTriggerId])

  const isDisabled = Boolean(
    disabled || ariaDisabled === true || ariaDisabled === "true"
  )

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    if (isDisabled) {
      event.preventDefault()
      return
    }
    onClick?.(event)
    if (event.defaultPrevented) return
    setOpen(!open)
  }

  const refCallback = React.useMemo(
    () =>
      composeRefs<HTMLButtonElement>(
        forwardedRef,
        triggerRef as React.MutableRefObject<HTMLButtonElement | null>
      ),
    [forwardedRef, triggerRef]
  )

  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      ref={refCallback}
      id={effectiveId ?? triggerId}
      {...(!asChild ? { type, disabled } : {})}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? contentId : undefined}
      aria-disabled={isDisabled ? true : ariaDisabled}
      data-slot="glass-popover-trigger"
      data-state={open ? "open" : "closed"}
      onClick={handleClick}
      {...props}
    />
  )
})
GlassPopoverTrigger.displayName = "GlassPopoverTrigger"

export type GlassPopoverCloseProps =
  React.ComponentPropsWithoutRef<"button"> & {
    asChild?: boolean
  }

export const GlassPopoverClose = React.forwardRef<
  HTMLButtonElement,
  GlassPopoverCloseProps
>(function GlassPopoverClose(
  { asChild = false, type = "button", onClick, ...props },
  forwardedRef
) {
  const { setOpen, restoreFocusToTrigger } =
    useGlassPopoverContext("GlassPopoverClose")

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    setOpen(false)
    restoreFocusToTrigger()
  }

  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      ref={forwardedRef}
      {...(!asChild ? { type } : {})}
      data-slot="glass-popover-close"
      onClick={handleClick}
      {...props}
    />
  )
})
GlassPopoverClose.displayName = "GlassPopoverClose"

export type GlassPopoverContentProps =
  React.ComponentPropsWithoutRef<"div"> & {
    tone?: GlassPopoverTone
    side?: GlassPopoverSide
    align?: GlassPopoverAlign
    sideOffset?: number
    collisionPadding?: number
    backdrop?: GlassPopoverBackdrop
    container?: HTMLElement | null
    glass?: Partial<GlassSettings>
    glassClassName?: string
    onEscapeKeyDown?: (event: KeyboardEvent) => void
    onInteractOutside?: (event: PointerEvent) => void
    onOpenAutoFocus?: (event: {
      defaultPrevented: boolean
      preventDefault: () => void
    }) => void
    onCloseAutoFocus?: (event: {
      defaultPrevented: boolean
      preventDefault: () => void
    }) => void
  }

export const GlassPopoverContent = React.forwardRef<
  HTMLDivElement,
  GlassPopoverContentProps
>(function GlassPopoverContent(
  {
    className,
    glassClassName,
    children,
    tone = "dark",
    side = "bottom",
    align = "center",
    sideOffset = 8,
    collisionPadding = 12,
    backdrop = "auto",
    container,
    glass,
    role = "dialog",
    style,
    onEscapeKeyDown,
    onInteractOutside,
    onOpenAutoFocus,
    onCloseAutoFocus,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    ...props
  },
  forwardedRef
) {
  const {
    open,
    setOpen,
    contentId,
    triggerId,
    triggerRef,
    contentRef,
    restoreFocusToTrigger,
    closeAutoFocusRef,
  } = useGlassPopoverContext("GlassPopoverContent")

  const [mounted, setMounted] = React.useState(false)
  const [portalTarget, setPortalTarget] = React.useState<HTMLElement | null>(null)
  const [position, setPosition] = React.useState<{
    top: number
    left: number
    side: GlassPopoverSide
  }>({ top: collisionPadding, left: collisionPadding, side })
  const [autoScene, setAutoScene] = React.useState(false)

  const onEscapeRef = React.useRef(onEscapeKeyDown)
  onEscapeRef.current = onEscapeKeyDown
  const onInteractOutsideRef = React.useRef(onInteractOutside)
  onInteractOutsideRef.current = onInteractOutside
  const onOpenAutoFocusRef = React.useRef(onOpenAutoFocus)
  onOpenAutoFocusRef.current = onOpenAutoFocus
  closeAutoFocusRef.current = onCloseAutoFocus

  const settings = mergeGlassSettings(GLASS_POPOVER_DEFAULTS, glass)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  useIsomorphicLayoutEffect(() => {
    if (!open || !mounted) return
    const resolvedHost =
      container ??
      triggerRef.current?.closest<HTMLElement>(
        '[role="dialog"], [data-slot="glass-popover-content"]'
      ) ??
      document.body
    setPortalTarget(resolvedHost)
  }, [open, mounted, container, triggerRef])

  const updatePosition = React.useCallback(() => {
    const triggerEl = triggerRef.current
    const contentEl = contentRef.current
    if (!triggerEl || !contentEl) return

    const computed = computeAnchoredPosition(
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

    const handleScroll = (event: Event) => {
      if (
        event.target instanceof Node &&
        contentRef.current?.contains(event.target)
      ) {
        return
      }
      updatePosition()
    }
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
  }, [open, mounted, portalTarget, updatePosition, contentRef])

  // Move focus into popover on open
  React.useEffect(() => {
    if (!open || !mounted || !portalTarget) return
    const contentEl = contentRef.current
    if (!contentEl) return

    const syntheticEvent = {
      defaultPrevented: false,
      preventDefault() {
        this.defaultPrevented = true
      },
    }
    onOpenAutoFocusRef.current?.(syntheticEvent)
    if (syntheticEvent.defaultPrevented) return

    const firstFocusable = contentEl.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
    if (firstFocusable) {
      firstFocusable.focus()
    } else {
      contentEl.focus()
    }
  }, [open, mounted, portalTarget, contentRef])

  // Window-capture Escape & Tab focus-order management + outside pointerdown + outside focusin dismiss
  React.useEffect(() => {
    if (!open || !mounted || !portalTarget) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing || event.keyCode === 229 || event.defaultPrevented) {
        return
      }
      const contentEl = contentRef.current
      if (!contentEl) return

      if (event.key === "Escape") {
        if (
          contentEl.querySelector(
            '[role="listbox"], [role="tooltip"], [data-slot="glass-popover-content"]'
          )
        ) {
          return
        }
        onEscapeRef.current?.(event)
        if (event.defaultPrevented) return
        event.preventDefault()
        event.stopPropagation()
        setOpen(false)
        restoreFocusToTrigger()
        return
      }

      if (event.key === "Tab") {
        const active = document.activeElement
        if (!(active instanceof HTMLElement) || !contentEl.contains(active)) {
          return
        }
        const focusables = Array.from(
          contentEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        )
        const first = focusables[0]
        const last = focusables[focusables.length - 1]

        if (event.shiftKey) {
          if (!first || active === first || active === contentEl) {
            event.preventDefault()
            setOpen(false)
            restoreFocusToTrigger()
          }
          return
        }

        if (!last || active === last) {
          event.preventDefault()
          setOpen(false)
          const triggerEl = triggerRef.current
          if (triggerEl) {
            const scopeRoot =
              portalTarget === document.body ? document : portalTarget
            const allFocusables = Array.from(
              scopeRoot.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
            ).filter((node) => !contentEl.contains(node))
            const triggerIdx = allFocusables.indexOf(triggerEl)
            const nextFocusable =
              triggerIdx >= 0 ? allFocusables[triggerIdx + 1] : undefined
            if (nextFocusable) {
              nextFocusable.focus()
              return
            }
          }
          restoreFocusToTrigger()
        }
      }
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (contentRef.current?.contains(target)) return
      if (triggerRef.current?.contains(target)) return
      onInteractOutsideRef.current?.(event)
      if (event.defaultPrevented) return
      setOpen(false)
    }

    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (contentRef.current?.contains(target)) return
      if (triggerRef.current?.contains(target)) return
      setOpen(false)
    }

    window.addEventListener("keydown", handleKeyDown, { capture: true })
    document.addEventListener("pointerdown", handlePointerDown, true)
    document.addEventListener("focusin", handleFocusIn)
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true)
      document.removeEventListener("pointerdown", handlePointerDown, true)
      document.removeEventListener("focusin", handleFocusIn)
    }
  }, [open, mounted, portalTarget, setOpen, contentRef, triggerRef, restoreFocusToTrigger])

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
  const resolvedAriaLabelledBy =
    ariaLabelledBy ?? (role === "dialog" && !ariaLabel ? triggerId : undefined)

  return createPortal(
    <div
      ref={refCallback}
      id={contentId}
      role={role}
      tabIndex={-1}
      aria-label={ariaLabel}
      aria-labelledby={resolvedAriaLabelledBy}
      data-slot="glass-popover-content"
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
        "pointer-events-auto z-[60] w-72 max-w-[calc(100vw-1.5rem)] outline-none transition-opacity duration-150 motion-reduce:transition-none motion-reduce:animate-none",
        className
      )}
      {...props}
    >
      <Glass
        {...settings}
        data-glass-primitive="popover"
        data-tone={tone}
        className={cn(
          "rounded-2xl bg-transparent shadow-[0_22px_56px_-10px_rgba(0,0,0,0.58)] data-[glass-fallback=true]:backdrop-blur-md",
          SHELL_TONE_CLASSES[tone],
          glassClassName
        )}
      >
        <div
          data-slot="glass-popover-surface"
          data-tone={tone}
          className={cn(
            "relative flex flex-col gap-3 rounded-2xl p-4 font-sans text-[14px] leading-relaxed",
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
GlassPopoverContent.displayName = "GlassPopoverContent"
