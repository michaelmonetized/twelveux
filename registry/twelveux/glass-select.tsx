"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { Check, ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

import { mergeGlassSettings, type GlassSettings } from "./glass/defaults"
import { Glass } from "./glass/glass"

export const GLASS_SELECT_DEFAULTS = {
  ior: 1.6,
  chromatic: 0.06,
  edgeWidth: 16,
  specPower: 50,
  specIntensity: 0.8,
  fresnelIntensity: 0.95,
  blur: 1.4,
  split: 0.08,
  splitAngle: 130,
  falloff: 36,
} as const satisfies GlassSettings

export type GlassSelectTone = "dark" | "light" | "surface"
export type GlassSelectSize = "sm" | "default" | "lg"
export type GlassSelectBackdrop = "auto" | "scene" | "capture"

const SHELL_TONE_CLASSES: Record<GlassSelectTone, string> = {
  dark: "border border-white/40 forced-colors:border-[FieldText]",
  light: "border border-slate-900/50 forced-colors:border-[FieldText]",
  surface: "border border-border/85 forced-colors:border-[FieldText]",
}

const SHELL_INVALID_CLASSES: Record<GlassSelectTone, string> = {
  dark: "border border-rose-400 forced-colors:border-2 forced-colors:border-[FieldText]",
  light: "border border-rose-700 forced-colors:border-2 forced-colors:border-[FieldText]",
  surface: "border border-destructive forced-colors:border-2 forced-colors:border-[FieldText]",
}

const FOCUS_RING_CLASSES =
  "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background"

const INVALID_FOCUS_RING_CLASSES: Record<GlassSelectTone, string> = {
  dark: "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-rose-400 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
  light:
    "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-rose-700 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
  surface:
    "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-destructive has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
}

const SURFACE_TONE_CLASSES: Record<GlassSelectTone, string> = {
  dark: "bg-black/72 text-white",
  light: "bg-white/90 text-slate-900",
  surface: "bg-card/95 text-card-foreground",
}

const POPUP_SHELL_TONE_CLASSES: Record<GlassSelectTone, string> = {
  dark: "border border-white/25 forced-colors:border-2 forced-colors:border-[CanvasText]",
  light: "border border-slate-900/20 forced-colors:border-2 forced-colors:border-[CanvasText]",
  surface: "border border-border/85 forced-colors:border-2 forced-colors:border-[CanvasText]",
}

const POPUP_SURFACE_TONE_CLASSES: Record<GlassSelectTone, string> = {
  dark: "bg-black/84 text-white",
  light: "bg-white/95 text-slate-900",
  surface: "bg-card/98 text-card-foreground",
}

const OPTION_ACTIVE_CLASSES: Record<GlassSelectTone, string> = {
  dark: "bg-white/18 text-white",
  light: "bg-slate-900/12 text-slate-950",
  surface: "bg-primary/20 text-foreground",
}

const TRIGGER_SIZE_CLASSES: Record<GlassSelectSize, string> = {
  sm: "min-h-11 md:min-h-9 px-3 py-1.5 text-[16px] md:text-[14px]",
  default: "min-h-11 px-3.5 py-2 text-[16px] md:text-[14px]",
  lg: "min-h-12 px-4 py-2.5 text-[16px]",
}

const PLACEHOLDER_TONE_CLASSES: Record<GlassSelectTone, string> = {
  dark: "text-white/75",
  light: "text-slate-600",
  surface: "text-card-foreground/90 dark:text-muted-foreground",
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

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

function extractNodeText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node)
  }
  if (Array.isArray(node)) {
    return node.map(extractNodeText).join("")
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractNodeText(node.props.children)
  }
  return ""
}

type SelectItemMeta = {
  value: string
  label: string
  disabled: boolean
  optionId: string
}

const GLASS_SELECT_ITEM_KIND = "GlassSelectItem"

function isSelectItemElement(
  el: React.ReactElement
): el is React.ReactElement<GlassSelectItemProps> {
  const type = el.type as { displayName?: string; __twelveuxKind?: string }
  return (
    type === GlassSelectItem ||
    type?.displayName === GLASS_SELECT_ITEM_KIND ||
    type?.__twelveuxKind === GLASS_SELECT_ITEM_KIND
  )
}

function collectSelectItems(
  children: React.ReactNode,
  idPrefix: string
): { items: SelectItemMeta[]; itemMap: Map<string, SelectItemMeta> } {
  const items: SelectItemMeta[] = []
  const itemMap = new Map<string, SelectItemMeta>()

  function walk(node: React.ReactNode) {
    React.Children.forEach(node, (child) => {
      if (!React.isValidElement(child)) return
      if (isSelectItemElement(child)) {
        const value = child.props.value
        const text =
          child.props.textValue ??
          extractNodeText(child.props.children).trim()
        const meta: SelectItemMeta = {
          value,
          label: text || value,
          disabled: Boolean(child.props.disabled),
          optionId: `${idPrefix}-opt-${items.length}`,
        }
        items.push(meta)
        itemMap.set(value, meta)
        return
      }
      const nestedChildren = (child.props as { children?: React.ReactNode })
        ?.children
      if (nestedChildren !== undefined) {
        walk(nestedChildren)
      }
    })
  }

  walk(children)
  return { items, itemMap }
}

type GlassSelectContextValue = {
  value: string | undefined
  selectValue: (next: string) => void
  open: boolean
  setOpen: (next: boolean) => void
  disabled: boolean
  required: boolean
  name?: string
  form?: string
  tone: GlassSelectTone
  size: GlassSelectSize
  staged: boolean
  listboxId: string
  triggerId: string
  setTriggerId: (id: string | null) => void
  triggerAriaLabel: string | undefined
  setTriggerAriaLabel: (label: string | undefined) => void
  triggerAriaLabelledBy: string | undefined
  setTriggerAriaLabelledBy: (id: string | undefined) => void
  items: SelectItemMeta[]
  itemMap: Map<string, SelectItemMeta>
  activeIndex: number
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>
  triggerRef: React.MutableRefObject<HTMLButtonElement | null>
  contentRef: React.MutableRefObject<HTMLDivElement | null>
  optionNodesRef: React.MutableRefObject<Map<string, HTMLDivElement>>
  handleNavigationKeyDown: (
    event: React.KeyboardEvent<HTMLElement>,
    isTriggerDisabled: boolean
  ) => void
}

const GlassSelectContext = React.createContext<GlassSelectContextValue | null>(
  null
)

const GlassSelectToneContext = React.createContext<GlassSelectTone | null>(null)

const GlassSelectGroupContext = React.createContext<{
  setLabelId: (id: string | undefined) => void
} | null>(null)

function useGlassSelectContext(componentName: string): GlassSelectContextValue {
  const ctx = React.useContext(GlassSelectContext)
  if (!ctx) {
    throw new Error(`${componentName} must be used within <GlassSelect>.`)
  }
  return ctx
}

function findNextEnabledIndex(
  items: SelectItemMeta[],
  startIndex: number,
  direction: 1 | -1
): number {
  let idx = startIndex
  while (idx >= 0 && idx < items.length) {
    if (!items[idx]?.disabled) return idx
    idx += direction
  }
  return -1
}

export type GlassSelectProps = {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  required?: boolean
  name?: string
  form?: string
  tone?: GlassSelectTone
  size?: GlassSelectSize
  /**
   * Render trigger and listbox with zero dedicated WebGL contexts for use
   * inside `<GlassStage>` or inside another `<Glass>` container (such as `GlassSheet`).
   */
  staged?: boolean
  children?: React.ReactNode
}

export function GlassSelect({
  value: controlledValue,
  defaultValue,
  onValueChange,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  required = false,
  name,
  form,
  tone = "dark",
  size = "default",
  staged = false,
  children,
}: GlassSelectProps) {
  const reactId = React.useId()
  const listboxId = `glass-select-listbox-${reactId}`
  const defaultTriggerId = `glass-select-trigger-${reactId}`

  const [uncontrolledValue, setUncontrolledValue] = React.useState<
    string | undefined
  >(defaultValue)
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const [customTriggerId, setCustomTriggerId] = React.useState<string | null>(
    null
  )
  const [triggerAriaLabel, setTriggerAriaLabel] = React.useState<
    string | undefined
  >(undefined)
  const [triggerAriaLabelledBy, setTriggerAriaLabelledBy] = React.useState<
    string | undefined
  >(undefined)
  const [activeIndex, setActiveIndex] = React.useState<number>(-1)

  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const optionNodesRef = React.useRef<Map<string, HTMLDivElement>>(new Map())
  const typeaheadRef = React.useRef<{ buffer: string; timer: number | null }>({
    buffer: "",
    timer: null,
  })

  React.useEffect(() => {
    const typeahead = typeaheadRef.current
    return () => {
      if (typeahead.timer !== null) {
        window.clearTimeout(typeahead.timer)
      }
    }
  }, [])

  const isValueControlled = controlledValue !== undefined
  const value = isValueControlled ? controlledValue : uncontrolledValue

  const isOpenControlled = controlledOpen !== undefined
  const open = isOpenControlled ? controlledOpen : uncontrolledOpen

  const { items, itemMap } = React.useMemo(
    () => collectSelectItems(children, `glass-select-${reactId}`),
    [children, reactId]
  )

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (disabled && next) return
      if (!isOpenControlled) {
        setUncontrolledOpen(next)
      }
      onOpenChange?.(next)
    },
    [disabled, isOpenControlled, onOpenChange]
  )

  const selectValue = React.useCallback(
    (next: string) => {
      const meta = itemMap.get(next)
      if (meta?.disabled) return
      if (!isValueControlled) {
        setUncontrolledValue(next)
      }
      onValueChange?.(next)
      setOpen(false)
      triggerRef.current?.focus()
    },
    [isValueControlled, itemMap, onValueChange, setOpen]
  )

  const scrollOptionIntoView = React.useCallback((meta: SelectItemMeta | undefined) => {
    if (!meta) return
    const node = optionNodesRef.current.get(meta.value)
    if (node && typeof node.scrollIntoView === "function") {
      node.scrollIntoView({ block: "nearest" })
    }
  }, [])

  // Sync activeIndex when opening; reset activeIndex and typeahead buffer on close
  React.useEffect(() => {
    if (!open) {
      setActiveIndex(-1)
      typeaheadRef.current.buffer = ""
      if (typeaheadRef.current.timer !== null) {
        window.clearTimeout(typeaheadRef.current.timer)
        typeaheadRef.current.timer = null
      }
      return
    }
    const selectedIdx =
      value !== undefined
        ? items.findIndex((item) => item.value === value && !item.disabled)
        : -1
    const fallbackIdx =
      selectedIdx >= 0 ? selectedIdx : findNextEnabledIndex(items, 0, 1)
    setActiveIndex((prev) =>
      prev >= 0 && prev < items.length && !items[prev]?.disabled
        ? prev
        : fallbackIdx
    )
  }, [open, items, value])

  const openWithActiveIndex = React.useCallback(
    (preferredIdx: number) => {
      const resolved =
        preferredIdx >= 0 && !items[preferredIdx]?.disabled
          ? preferredIdx
          : findNextEnabledIndex(items, 0, 1)
      setActiveIndex(resolved)
      setOpen(true)
    },
    [items, setOpen]
  )

  const handleNavigationKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLElement>, isTriggerDisabled: boolean) => {
      if (disabled || isTriggerDisabled) return
      if (event.nativeEvent.isComposing) return

      const key = event.key
      const firstEnabled = findNextEnabledIndex(items, 0, 1)
      const lastEnabled = findNextEnabledIndex(items, items.length - 1, -1)
      const selectedIdx =
        value !== undefined
          ? items.findIndex((item) => item.value === value && !item.disabled)
          : -1

      if (!open) {
        if (key === "ArrowDown" || key === "Enter" || key === " ") {
          event.preventDefault()
          openWithActiveIndex(selectedIdx >= 0 ? selectedIdx : firstEnabled)
          return
        }
        if (key === "ArrowUp") {
          event.preventDefault()
          openWithActiveIndex(selectedIdx >= 0 ? selectedIdx : lastEnabled)
          return
        }
        if (key === "Home") {
          event.preventDefault()
          openWithActiveIndex(firstEnabled)
          return
        }
        if (key === "End") {
          event.preventDefault()
          openWithActiveIndex(lastEnabled)
          return
        }
        return
      }

      if (key === "ArrowDown") {
        event.preventDefault()
        const nextIdx =
          activeIndex < 0
            ? firstEnabled
            : findNextEnabledIndex(items, activeIndex + 1, 1)
        if (nextIdx >= 0) {
          setActiveIndex(nextIdx)
          scrollOptionIntoView(items[nextIdx])
        }
        return
      }

      if (key === "ArrowUp") {
        event.preventDefault()
        const prevIdx =
          activeIndex < 0
            ? lastEnabled
            : findNextEnabledIndex(items, activeIndex - 1, -1)
        if (prevIdx >= 0) {
          setActiveIndex(prevIdx)
          scrollOptionIntoView(items[prevIdx])
        }
        return
      }

      if (key === "Home") {
        event.preventDefault()
        if (firstEnabled >= 0) {
          setActiveIndex(firstEnabled)
          scrollOptionIntoView(items[firstEnabled])
        }
        return
      }

      if (key === "End") {
        event.preventDefault()
        if (lastEnabled >= 0) {
          setActiveIndex(lastEnabled)
          scrollOptionIntoView(items[lastEnabled])
        }
        return
      }

      if (key === "Enter") {
        event.preventDefault()
        const activeItem = activeIndex >= 0 ? items[activeIndex] : undefined
        if (activeItem && !activeItem.disabled) {
          selectValue(activeItem.value)
        } else {
          setOpen(false)
        }
        return
      }

      if (key === " ") {
        event.preventDefault()
        if (typeaheadRef.current.buffer.length > 0) {
          const nextQuery = `${typeaheadRef.current.buffer} `
          typeaheadRef.current.buffer = nextQuery
          if (typeaheadRef.current.timer !== null) {
            window.clearTimeout(typeaheadRef.current.timer)
          }
          typeaheadRef.current.timer = window.setTimeout(() => {
            typeaheadRef.current.buffer = ""
            typeaheadRef.current.timer = null
          }, 500)
          const matchIdx = items.findIndex(
            (item) =>
              !item.disabled &&
              item.label.toLowerCase().startsWith(nextQuery.toLowerCase())
          )
          if (matchIdx >= 0) {
            setActiveIndex(matchIdx)
            scrollOptionIntoView(items[matchIdx])
          }
          return
        }
        const activeItem = activeIndex >= 0 ? items[activeIndex] : undefined
        if (activeItem && !activeItem.disabled) {
          selectValue(activeItem.value)
        } else {
          setOpen(false)
        }
        return
      }

      if (key === "Tab") {
        setOpen(false)
        return
      }

      if (
        key.length === 1 &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.metaKey
      ) {
        event.preventDefault()
        const nextQuery = `${typeaheadRef.current.buffer}${key}`
        typeaheadRef.current.buffer = nextQuery
        if (typeaheadRef.current.timer !== null) {
          window.clearTimeout(typeaheadRef.current.timer)
        }
        typeaheadRef.current.timer = window.setTimeout(() => {
          typeaheadRef.current.buffer = ""
          typeaheadRef.current.timer = null
        }, 500)

        const normalized = nextQuery.toLowerCase()
        const startOffset = activeIndex >= 0 ? activeIndex : 0
        let found = -1
        for (let i = 0; i < items.length; i++) {
          const idx = (startOffset + i) % items.length
          const candidate = items[idx]
          if (
            candidate &&
            !candidate.disabled &&
            candidate.label.toLowerCase().startsWith(normalized)
          ) {
            found = idx
            break
          }
        }
        if (found >= 0) {
          setActiveIndex(found)
          scrollOptionIntoView(items[found])
        }
      }
    },
    [
      disabled,
      items,
      value,
      open,
      activeIndex,
      openWithActiveIndex,
      scrollOptionIntoView,
      selectValue,
      setOpen,
    ]
  )

  const contextValue = React.useMemo<GlassSelectContextValue>(
    () => ({
      value,
      selectValue,
      open,
      setOpen,
      disabled,
      required,
      name,
      form,
      tone,
      size,
      staged,
      listboxId,
      triggerId: customTriggerId ?? defaultTriggerId,
      setTriggerId: setCustomTriggerId,
      triggerAriaLabel,
      setTriggerAriaLabel,
      triggerAriaLabelledBy,
      setTriggerAriaLabelledBy,
      items,
      itemMap,
      activeIndex,
      setActiveIndex,
      triggerRef,
      contentRef,
      optionNodesRef,
      handleNavigationKeyDown,
    }),
    [
      value,
      selectValue,
      open,
      setOpen,
      disabled,
      required,
      name,
      form,
      tone,
      size,
      staged,
      listboxId,
      customTriggerId,
      defaultTriggerId,
      triggerAriaLabel,
      triggerAriaLabelledBy,
      items,
      itemMap,
      activeIndex,
      handleNavigationKeyDown,
    ]
  )

  return (
    <GlassSelectContext.Provider value={contextValue}>
      {children}
      {name ? (
        <input
          type="hidden"
          name={name}
          value={value ?? ""}
          form={form}
          disabled={disabled || value === undefined}
        />
      ) : null}
    </GlassSelectContext.Provider>
  )
}

export type GlassSelectTriggerProps = Omit<
  React.ComponentPropsWithoutRef<"button">,
  "type" | "role"
> & {
  tone?: GlassSelectTone
  size?: GlassSelectSize
  staged?: boolean
  glass?: Partial<GlassSettings>
  glassClassName?: string
}

export const GlassSelectTrigger = React.forwardRef<
  HTMLButtonElement,
  GlassSelectTriggerProps
>(function GlassSelectTrigger(
  {
    className,
    glassClassName,
    children,
    id,
    tone: propTone,
    size: propSize,
    staged: propStaged,
    disabled: propDisabled,
    glass,
    onClick,
    onKeyDown,
    "aria-invalid": ariaInvalid,
    "aria-disabled": ariaDisabled,
    "aria-required": ariaRequired,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    ...props
  },
  forwardedRef
) {
  const ctx = useGlassSelectContext("GlassSelectTrigger")
  const tone = propTone ?? ctx.tone
  const size = propSize ?? ctx.size
  const staged = propStaged ?? ctx.staged
  const isDisabled = Boolean(
    ctx.disabled ||
      propDisabled ||
      ariaDisabled === true ||
      ariaDisabled === "true"
  )
  const invalid = isAriaInvalid(ariaInvalid)
  const settings = mergeGlassSettings(GLASS_SELECT_DEFAULTS, glass)

  const {
    setTriggerId,
    setTriggerAriaLabel,
    setTriggerAriaLabelledBy,
  } = ctx

  React.useEffect(() => {
    setTriggerId(id ?? null)
  }, [id, setTriggerId])

  React.useEffect(() => {
    setTriggerAriaLabel(ariaLabel)
  }, [ariaLabel, setTriggerAriaLabel])

  React.useEffect(() => {
    setTriggerAriaLabelledBy(ariaLabelledBy)
  }, [ariaLabelledBy, setTriggerAriaLabelledBy])

  const activeItem =
    ctx.open && ctx.activeIndex >= 0 ? ctx.items[ctx.activeIndex] : undefined

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    if (isDisabled) {
      event.preventDefault()
      return
    }
    onClick?.(event)
    if (event.defaultPrevented) return
    if (!ctx.open) {
      event.currentTarget.focus()
    }
    ctx.setOpen(!ctx.open)
  }

  const handleKeyDown: React.KeyboardEventHandler<HTMLButtonElement> = (
    event
  ) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    ctx.handleNavigationKeyDown(event, isDisabled)
  }

  const refCallback = React.useMemo(
    () => composeRefs<HTMLButtonElement>(forwardedRef, ctx.triggerRef),
    [forwardedRef, ctx.triggerRef]
  )

  const shellClasses = cn(
    "block w-full min-w-0 rounded-xl bg-transparent shadow-[0_10px_28px_-8px_rgba(0,0,0,0.45)] transition-shadow duration-150 motion-reduce:transition-none",
    invalid ? SHELL_INVALID_CLASSES[tone] : SHELL_TONE_CLASSES[tone],
    invalid ? INVALID_FOCUS_RING_CLASSES[tone] : FOCUS_RING_CLASSES,
    "forced-colors:has-[:disabled]:border-[GrayText] forced-colors:data-[disabled]:border-[GrayText]",
    isDisabled && "cursor-not-allowed opacity-50 forced-colors:opacity-100",
    glassClassName
  )

  const buttonNode = (
    <GlassSelectToneContext.Provider value={tone}>
      <button
        ref={refCallback}
        id={id ?? ctx.triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={ctx.open}
        aria-controls={ctx.open ? ctx.listboxId : undefined}
        aria-activedescendant={activeItem?.optionId}
        aria-invalid={ariaInvalid}
        aria-required={ctx.required ? true : ariaRequired}
        aria-disabled={isDisabled ? true : ariaDisabled}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        disabled={ctx.disabled || propDisabled}
        data-slot="glass-select-trigger"
        data-state={ctx.open ? "open" : "closed"}
        data-tone={tone}
        data-invalid={invalid ? "" : undefined}
        data-disabled={isDisabled ? "" : undefined}
        data-staged={staged ? "true" : undefined}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={cn(
          "flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl text-left font-sans leading-normal transition-colors motion-reduce:transition-none",
          "outline-none focus-visible:outline-none forced-colors:focus-visible:outline-solid forced-colors:focus-visible:outline-2 forced-colors:focus-visible:-outline-offset-2 forced-colors:focus-visible:outline-[Highlight]",
          "disabled:cursor-not-allowed data-[disabled]:cursor-not-allowed forced-colors:disabled:text-[GrayText] forced-colors:data-[disabled]:text-[GrayText]",
          SURFACE_TONE_CLASSES[tone],
          TRIGGER_SIZE_CLASSES[size],
          className
        )}
        {...props}
      >
        <span className="min-w-0 flex-1 truncate">{children}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 opacity-80 transition-transform duration-150 motion-reduce:transition-none",
            ctx.open && "rotate-180"
          )}
        />
      </button>
    </GlassSelectToneContext.Provider>
  )

  if (staged) {
    return (
      <div
        data-glass-face=""
        data-slot="glass"
        data-glass-primitive="select"
        data-tone={tone}
        data-invalid={invalid ? "" : undefined}
        data-disabled={isDisabled ? "" : undefined}
        data-staged="true"
        className={cn(
          "relative overflow-hidden backdrop-blur-md [[data-glass-stage=active]_&]:backdrop-blur-none",
          shellClasses
        )}
      >
        {buttonNode}
      </div>
    )
  }

  return (
    <Glass
      {...settings}
      data-glass-primitive="select"
      data-tone={tone}
      data-invalid={invalid ? "" : undefined}
      data-disabled={isDisabled ? "" : undefined}
      className={cn(
        "data-[glass-fallback=true]:backdrop-blur-md",
        shellClasses
      )}
    >
      {buttonNode}
    </Glass>
  )
})
GlassSelectTrigger.displayName = "GlassSelectTrigger"

export type GlassSelectValueProps = React.ComponentPropsWithoutRef<"span"> & {
  placeholder?: string
}

export function GlassSelectValue({
  placeholder,
  className,
  children,
  ...props
}: GlassSelectValueProps) {
  const ctx = useGlassSelectContext("GlassSelectValue")
  const tone = React.useContext(GlassSelectToneContext) ?? ctx.tone
  const { value, itemMap } = ctx
  const selectedMeta = value !== undefined ? itemMap.get(value) : undefined
  const hasSelection = value !== undefined && value !== ""
  const display =
    children ?? (hasSelection ? (selectedMeta?.label ?? value) : placeholder)

  return (
    <span
      data-slot="glass-select-value"
      data-placeholder={hasSelection ? undefined : ""}
      className={cn(
        "block truncate",
        !hasSelection && PLACEHOLDER_TONE_CLASSES[tone],
        className
      )}
      {...props}
    >
      {display}
    </span>
  )
}

export type GlassSelectContentProps = Omit<
  React.ComponentPropsWithoutRef<"div">,
  "role"
> & {
  tone?: GlassSelectTone
  staged?: boolean
  sideOffset?: number
  collisionPadding?: number
  backdrop?: GlassSelectBackdrop
  container?: HTMLElement | null
  glass?: Partial<GlassSettings>
  glassClassName?: string
}

export const GlassSelectContent = React.forwardRef<
  HTMLDivElement,
  GlassSelectContentProps
>(function GlassSelectContent(
  {
    className,
    glassClassName,
    children,
    tone: propTone,
    staged: propStaged,
    sideOffset = 6,
    collisionPadding = 12,
    backdrop = "auto",
    container,
    glass,
    style,
    onKeyDown,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    ...props
  },
  forwardedRef
) {
  const ctx = useGlassSelectContext("GlassSelectContent")
  const tone = propTone ?? ctx.tone
  const staged = propStaged ?? ctx.staged
  const settings = mergeGlassSettings(GLASS_SELECT_DEFAULTS, glass)

  const [mounted, setMounted] = React.useState(false)
  const [portalTarget, setPortalTarget] = React.useState<HTMLElement | null>(
    null
  )
  const [layout, setLayout] = React.useState<{
    top: number
    left: number
    minWidth: number
    maxHeight: number
    side: "top" | "bottom"
  }>({
    top: collisionPadding,
    left: collisionPadding,
    minWidth: 200,
    maxHeight: 256,
    side: "bottom",
  })
  const [autoScene, setAutoScene] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  useIsomorphicLayoutEffect(() => {
    if (!ctx.open || !mounted) return
    const host =
      container ??
      ctx.triggerRef.current?.closest<HTMLElement>(
        '[role="dialog"], [data-slot="glass-popover-content"]'
      ) ??
      document.body
    setPortalTarget(host)
  }, [ctx.open, mounted, container, ctx.triggerRef])

  const updateLayout = React.useCallback(() => {
    const triggerEl = ctx.triggerRef.current
    const contentEl = ctx.contentRef.current
    if (!triggerEl || !contentEl) return

    const triggerRect = triggerEl.getBoundingClientRect()
    const contentRect = contentEl.getBoundingClientRect()
    const vw = typeof window !== "undefined" ? window.innerWidth : 1024
    const vh = typeof window !== "undefined" ? window.innerHeight : 768

    const maxViewportW = Math.max(160, vw - collisionPadding * 2)
    const minWidth = Math.min(
      Math.max(
        Number.isFinite(triggerRect.width) && triggerRect.width > 0
          ? triggerRect.width
          : 200,
        160
      ),
      maxViewportW
    )
    const measuredW =
      Number.isFinite(contentRect.width) && contentRect.width > 0
        ? Math.max(contentRect.width, minWidth)
        : minWidth
    const width = Math.min(measuredW, maxViewportW)

    const spaceBelow = Math.max(0, vh - triggerRect.bottom - sideOffset - collisionPadding)
    const spaceAbove = Math.max(0, triggerRect.top - sideOffset - collisionPadding)
    const openAbove = spaceBelow < 160 && spaceAbove > spaceBelow
    const availableHeight = Math.max(120, Math.min(280, openAbove ? spaceAbove : spaceBelow))
    const estimatedH =
      Number.isFinite(contentRect.height) && contentRect.height > 0
        ? Math.min(contentRect.height, availableHeight)
        : availableHeight

    const rawTop = openAbove
      ? triggerRect.top - estimatedH - sideOffset
      : triggerRect.bottom + sideOffset
    const maxTop = Math.max(collisionPadding, vh - estimatedH - collisionPadding)
    const top = Math.round(Math.min(Math.max(rawTop, collisionPadding), maxTop))

    const maxLeft = Math.max(collisionPadding, vw - width - collisionPadding)
    const left = Math.round(
      Math.min(Math.max(triggerRect.left, collisionPadding), maxLeft)
    )

    const resolvedTop = Number.isFinite(top) ? top : collisionPadding
    const resolvedLeft = Number.isFinite(left) ? left : collisionPadding
    const resolvedSide: "top" | "bottom" = openAbove ? "top" : "bottom"

    setLayout((prev) =>
      prev.top === resolvedTop &&
      prev.left === resolvedLeft &&
      prev.minWidth === minWidth &&
      prev.maxHeight === availableHeight &&
      prev.side === resolvedSide
        ? prev
        : {
            top: resolvedTop,
            left: resolvedLeft,
            minWidth,
            maxHeight: availableHeight,
            side: resolvedSide,
          }
    )

    if (backdrop === "auto") {
      setAutoScene(
        hasVisibleSceneImage({
          left: resolvedLeft,
          top: resolvedTop,
          right: resolvedLeft + width,
          bottom: resolvedTop + estimatedH,
          width,
          height: estimatedH,
        })
      )
    } else {
      setAutoScene(false)
    }
  }, [ctx.triggerRef, ctx.contentRef, sideOffset, collisionPadding, backdrop])

  useIsomorphicLayoutEffect(() => {
    if (!ctx.open || !mounted || !portalTarget) return
    updateLayout()

    const handleScroll = (event: Event) => {
      if (
        event.target instanceof Node &&
        ctx.contentRef.current?.contains(event.target)
      ) {
        return
      }
      updateLayout()
    }
    const handleResize = () => updateLayout()

    window.addEventListener("scroll", handleScroll, {
      capture: true,
      passive: true,
    })
    window.addEventListener("resize", handleResize, { passive: true })
    return () => {
      window.removeEventListener("scroll", handleScroll, true)
      window.removeEventListener("resize", handleResize)
    }
  }, [ctx.open, mounted, portalTarget, updateLayout, ctx.contentRef])

  const { open, setOpen, triggerRef, contentRef } = ctx

  // Window-capture Escape + outside pointerdown dismiss
  React.useEffect(() => {
    if (!open || !mounted || !portalTarget) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      if (event.isComposing || event.keyCode === 229 || event.defaultPrevented) {
        return
      }
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
      triggerRef.current?.focus()
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (contentRef.current?.contains(target)) return
      if (triggerRef.current?.contains(target)) return
      setOpen(false)
    }

    window.addEventListener("keydown", handleKeyDown, { capture: true })
    document.addEventListener("pointerdown", handlePointerDown, true)
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true)
      document.removeEventListener("pointerdown", handlePointerDown, true)
    }
  }, [open, setOpen, triggerRef, contentRef, mounted, portalTarget])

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
  const resolvedAriaLabel = ariaLabel ?? ctx.triggerAriaLabel
  const resolvedAriaLabelledBy =
    ariaLabelledBy ??
    (!resolvedAriaLabel
      ? (ctx.triggerAriaLabelledBy ?? ctx.triggerId)
      : undefined)

  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (event) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    ctx.handleNavigationKeyDown(event, false)
  }

  const listboxBody = (
    <GlassSelectToneContext.Provider value={tone}>
      <div
        id={ctx.listboxId}
        role="listbox"
        tabIndex={-1}
        aria-label={resolvedAriaLabel}
        aria-labelledby={resolvedAriaLabelledBy}
        data-slot="glass-select-listbox"
        data-tone={tone}
        onKeyDown={handleKeyDown}
        style={{ maxHeight: `${layout.maxHeight}px` }}
        className={cn(
          "flex flex-col gap-0.5 overflow-y-auto overscroll-contain rounded-xl p-1.5 font-sans outline-none",
          POPUP_SURFACE_TONE_CLASSES[tone]
        )}
      >
        {children}
      </div>
    </GlassSelectToneContext.Provider>
  )

  return createPortal(
    <div
      ref={refCallback}
      data-slot="glass-select-content"
      data-state="open"
      data-side={layout.side}
      data-tone={tone}
      data-staged={staged ? "true" : undefined}
      data-glass-ignore=""
      data-glass-over-scene={
        useScene ? "" : needsSceneOptOut ? "false" : undefined
      }
      style={{
        position: "fixed",
        top: `${layout.top}px`,
        left: `${layout.left}px`,
        minWidth: `${layout.minWidth}px`,
        ...style,
      }}
      className={cn(
        "pointer-events-auto z-[60] max-w-[calc(100vw-1.5rem)] outline-none",
        className
      )}
      {...props}
    >
      {staged ? (
        <div
          data-glass-face=""
          data-slot="glass"
          data-glass-primitive="select-content"
          data-tone={tone}
          data-staged="true"
          className={cn(
            "relative overflow-hidden rounded-xl bg-transparent shadow-[0_22px_56px_-10px_rgba(0,0,0,0.6)] backdrop-blur-md [[data-glass-stage=active]_&]:backdrop-blur-none",
            POPUP_SHELL_TONE_CLASSES[tone],
            glassClassName
          )}
        >
          {listboxBody}
        </div>
      ) : (
        <Glass
          {...settings}
          data-glass-primitive="select-content"
          data-tone={tone}
          className={cn(
            "rounded-xl bg-transparent shadow-[0_22px_56px_-10px_rgba(0,0,0,0.6)] data-[glass-fallback=true]:backdrop-blur-md",
            POPUP_SHELL_TONE_CLASSES[tone],
            glassClassName
          )}
        >
          {listboxBody}
        </Glass>
      )}
    </div>,
    portalTarget
  )
})
GlassSelectContent.displayName = "GlassSelectContent"

export type GlassSelectGroupProps = React.ComponentPropsWithoutRef<"div">

export const GlassSelectGroup = React.forwardRef<
  HTMLDivElement,
  GlassSelectGroupProps
>(function GlassSelectGroup(
  { className, "aria-labelledby": ariaLabelledBy, ...props },
  ref
) {
  const [registeredLabelId, setRegisteredLabelId] = React.useState<
    string | undefined
  >(undefined)
  const groupCtx = React.useMemo(
    () => ({ setLabelId: setRegisteredLabelId }),
    []
  )

  return (
    <GlassSelectGroupContext.Provider value={groupCtx}>
      <div
        ref={ref}
        role="group"
        aria-labelledby={ariaLabelledBy ?? registeredLabelId}
        data-slot="glass-select-group"
        className={cn("flex flex-col gap-0.5", className)}
        {...props}
      />
    </GlassSelectGroupContext.Provider>
  )
})
GlassSelectGroup.displayName = "GlassSelectGroup"

export type GlassSelectLabelProps = React.ComponentPropsWithoutRef<"div">

export const GlassSelectLabel = React.forwardRef<
  HTMLDivElement,
  GlassSelectLabelProps
>(function GlassSelectLabel({ className, id, ...props }, ref) {
  const autoId = React.useId()
  const resolvedId = id ?? `glass-select-label-${autoId}`
  const groupCtx = React.useContext(GlassSelectGroupContext)

  React.useEffect(() => {
    if (!groupCtx) return
    groupCtx.setLabelId(resolvedId)
    return () => {
      groupCtx.setLabelId(undefined)
    }
  }, [groupCtx, resolvedId])

  return (
    <div
      ref={ref}
      id={resolvedId}
      role="presentation"
      data-slot="glass-select-label"
      className={cn(
        "px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] opacity-90",
        className
      )}
      {...props}
    />
  )
})
GlassSelectLabel.displayName = "GlassSelectLabel"

export type GlassSelectItemProps = Omit<
  React.ComponentPropsWithoutRef<"div">,
  "role"
> & {
  value: string
  disabled?: boolean
  textValue?: string
}

export const GlassSelectItem = React.forwardRef<
  HTMLDivElement,
  GlassSelectItemProps
>(function GlassSelectItem(
  {
    className,
    value,
    disabled = false,
    textValue: _textValue,
    children,
    onClick,
    onMouseDown,
    onPointerMove,
    onKeyDown,
    ...props
  },
  forwardedRef
) {
  const ctx = useGlassSelectContext("GlassSelectItem")
  const tone = React.useContext(GlassSelectToneContext) ?? ctx.tone
  const itemIndex = ctx.items.findIndex((item) => item.value === value)
  const meta = ctx.itemMap.get(value)
  const isSelected = ctx.value === value
  const isHighlighted = itemIndex >= 0 && ctx.activeIndex === itemIndex
  const isDisabled = Boolean(disabled)

  const registerNode = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (node) {
        ctx.optionNodesRef.current.set(value, node)
      } else {
        ctx.optionNodesRef.current.delete(value)
      }
    },
    [ctx.optionNodesRef, value]
  )

  const refCallback = React.useMemo(
    () => composeRefs<HTMLDivElement>(forwardedRef, registerNode),
    [forwardedRef, registerNode]
  )

  const handleMouseDown: React.MouseEventHandler<HTMLDivElement> = (event) => {
    // Prevent mouse clicks from blurring the combobox trigger (never intercepts touch scroll)
    event.preventDefault()
    onMouseDown?.(event)
  }

  const handlePointerMove: React.PointerEventHandler<HTMLDivElement> = (
    event
  ) => {
    onPointerMove?.(event)
    if (event.pointerType === "touch") return
    if (!isDisabled && itemIndex >= 0 && ctx.activeIndex !== itemIndex) {
      ctx.setActiveIndex(itemIndex)
    }
  }

  const handleClick: React.MouseEventHandler<HTMLDivElement> = (event) => {
    if (isDisabled) {
      event.preventDefault()
      return
    }
    onClick?.(event)
    if (event.defaultPrevented) return
    ctx.selectValue(value)
  }

  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (event) => {
    onKeyDown?.(event)
  }

  return (
    <div
      ref={refCallback}
      id={meta?.optionId}
      role="option"
      tabIndex={-1}
      aria-selected={isSelected}
      aria-disabled={isDisabled || undefined}
      data-slot="glass-select-item"
      data-value={value}
      data-state={isSelected ? "checked" : "unchecked"}
      data-highlighted={isHighlighted ? "" : undefined}
      data-disabled={isDisabled ? "" : undefined}
      onMouseDown={handleMouseDown}
      onPointerMove={handlePointerMove}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative flex min-h-11 select-none items-center justify-between gap-2 rounded-lg px-3 py-2 text-[15px] leading-snug transition-colors motion-reduce:transition-none md:text-[14px]",
        isDisabled
          ? "cursor-not-allowed opacity-45 forced-colors:opacity-100 forced-colors:text-[GrayText]"
          : "cursor-pointer",
        isHighlighted && !isDisabled && OPTION_ACTIVE_CLASSES[tone],
        isHighlighted &&
          !isDisabled &&
          "forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]",
        isSelected && "font-semibold",
        className
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {isSelected ? (
        <Check className="size-4 shrink-0" aria-hidden="true" />
      ) : null}
    </div>
  )
})
GlassSelectItem.displayName = GLASS_SELECT_ITEM_KIND
;(GlassSelectItem as unknown as { __twelveuxKind: string }).__twelveuxKind =
  GLASS_SELECT_ITEM_KIND
