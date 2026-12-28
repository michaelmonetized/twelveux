"use client"

import * as React from "react"
import { Command, CornerDownLeft, Search, X } from "lucide-react"

import { cn } from "@/lib/utils"

import { GlassBadge } from "../glass-badge"
import { GlassButton } from "../glass-button"
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogHeader,
  GlassDialogTitle,
  GlassDialogTrigger,
  type GlassDialogTone,
} from "../glass-dialog"
import { GlassInput, GlassLabel } from "../glass-input"

export type GlassCommandItem = {
  id: string
  label: string
  group: string
  description?: string
  keywords?: string[]
  shortcut?: string
  badge?: string
  disabled?: boolean
  onSelect?: () => void
}

export type GlassCommandPaletteProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  commands?: GlassCommandItem[]
  onSelect?: (command: GlassCommandItem) => void
  tone?: GlassDialogTone
  title?: string
  description?: string
  searchLabel?: string
  searchPlaceholder?: string
  emptyMessage?: string
  triggerLabel?: string
  /**
   * Optional custom trigger element (`asChild`). Pass `null` to omit the trigger
   * button for controlled or hotkey-only usage; omit (`undefined`) to render the
   * default `GlassButton`.
   */
  trigger?: React.ReactElement | null
  /**
   * Opt-in `Cmd+K` / `Ctrl+K` global shortcut (default `false`). Automatically
   * ignores keystrokes while typing inside inputs, textareas, selects, or
   * contenteditable elements.
   */
  enableHotkey?: boolean
  closeOnSelect?: boolean
  container?: HTMLElement | null
  className?: string
}

export const DEFAULT_GLASS_COMMANDS: GlassCommandItem[] = [
  {
    id: "nav-docs",
    label: "Open Docs & Quickstart",
    group: "Navigation",
    description: "Inspect registry items, optical presets, and CLI install commands.",
    keywords: ["documentation", "cli", "install", "guide"],
    shortcut: "G D",
  },
  {
    id: "nav-playground",
    label: "Jump to Live Playground",
    group: "Navigation",
    description: "Tune WebGL liquid glass shader controls over photography.",
    keywords: ["webgl", "shader", "hero", "optics"],
    shortcut: "G P",
  },
  {
    id: "nav-kit",
    label: "Inspect GlassStage Kit",
    group: "Navigation",
    description: "Preview shared single-context GlassStage controls.",
    keywords: ["stage", "controls", "lens", "kit"],
    shortcut: "G K",
  },
  {
    id: "preset-mocha",
    label: "Preview Catppuccin Mocha",
    group: "Surface Presets",
    description: "Switch documentation previews to the dark Mocha token palette.",
    keywords: ["theme", "dark", "palette", "surface"],
    badge: "Dark",
  },
  {
    id: "preset-latte",
    label: "Preview Catppuccin Latte",
    group: "Surface Presets",
    description: "Switch documentation previews to the light Latte token palette.",
    keywords: ["theme", "light", "palette", "surface"],
    badge: "Light",
  },
  {
    id: "preset-frost",
    label: "Apply Soft Frost Optics",
    group: "Surface Presets",
    description: "Lower IOR and soften chromatic split for dense utility surfaces.",
    keywords: ["ior", "blur", "refraction", "soft"],
  },
  {
    id: "action-copy-registry",
    label: "Copy Registry Index URL",
    group: "Workspace Actions",
    description: "Copy the hosted shadcn/ui registry.json URL to the clipboard.",
    keywords: ["json", "shadcn", "clipboard", "url"],
    shortcut: "C R",
  },
  {
    id: "action-reset-demo",
    label: "Reset Demo Preferences",
    group: "Workspace Actions",
    description: "Restore all local preview settings back to starter defaults.",
    keywords: ["defaults", "clear", "restore"],
  },
  {
    id: "action-caustics",
    label: "Experimental Caustics Pass",
    group: "Workspace Actions",
    description: "Disabled sample item demonstrating keyboard skip behavior.",
    keywords: ["experimental", "disabled"],
    badge: "Disabled",
    disabled: true,
  },
]

type InnerTone = "dark" | "light" | "surface"

const MUTED_TEXT_CLASSES: Record<InnerTone, string> = {
  dark: "text-white/80",
  light: "text-slate-700",
  surface: "text-muted-foreground",
}

const DIVIDER_CLASSES: Record<InnerTone, string> = {
  dark: "border-white/20",
  light: "border-slate-900/20",
  surface: "border-border",
}

const OPTION_ACTIVE_CLASSES: Record<InnerTone, string> = {
  dark: "bg-white/18 text-white ring-2 ring-inset ring-white forced-colors:border-2 forced-colors:border-[Highlight]",
  light:
    "bg-slate-900/12 text-slate-950 ring-2 ring-inset ring-slate-900 forced-colors:border-2 forced-colors:border-[Highlight]",
  surface:
    "bg-primary/15 text-foreground ring-2 ring-inset ring-primary forced-colors:border-2 forced-colors:border-[Highlight]",
}

const OPTION_IDLE_CLASSES: Record<InnerTone, string> = {
  dark: "text-white hover:bg-white/10",
  light: "text-slate-900 hover:bg-slate-900/8",
  surface: "text-card-foreground hover:bg-secondary/70",
}

const KBD_CLASSES: Record<InnerTone, string> = {
  dark: "border-white/35 bg-black/45 text-white",
  light: "border-slate-900/35 bg-slate-900/8 text-slate-900",
  surface: "border-input bg-secondary text-secondary-foreground",
}

const BUTTON_OUTLINE_CLASSES: Record<InnerTone, string> = {
  dark: "border-white/35 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-white",
  light:
    "border-slate-900/40 bg-slate-900/8 text-slate-900 hover:bg-slate-900/15 focus-visible:outline-slate-900",
  surface:
    "border-input bg-secondary text-secondary-foreground hover:bg-secondary/80 focus-visible:outline-ring",
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  const tagName = target.tagName
  if (tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT") {
    return true
  }
  if (target instanceof HTMLElement && target.isContentEditable) {
    return true
  }
  const roleTextbox = target.closest("[role='textbox']")
  if (roleTextbox) return true
  return false
}

function hasOtherModalDialogOpen(): boolean {
  if (typeof document === "undefined") return false
  return Boolean(
    document.querySelector(
      "[role='dialog'][aria-modal='true'], [role='alertdialog'], dialog[open], [role='dialog'][data-state='open']:not([data-slot='glass-popover-content'])"
    )
  )
}

function findNextEnabledIndex(
  items: GlassCommandItem[],
  startIndex: number,
  direction: 1 | -1
): number {
  const count = items.length
  if (count === 0) return -1
  for (let step = 1; step <= count; step++) {
    const idx = (startIndex + direction * step + count) % count
    if (!items[idx]?.disabled) return idx
  }
  return -1
}

function findFirstEnabledIndex(items: GlassCommandItem[]): number {
  return items.findIndex((item) => !item.disabled)
}

function findLastEnabledIndex(items: GlassCommandItem[]): number {
  for (let i = items.length - 1; i >= 0; i--) {
    if (!items[i]?.disabled) return i
  }
  return -1
}

export function GlassCommandPalette({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  commands = DEFAULT_GLASS_COMMANDS,
  onSelect,
  tone = "dark",
  title = "Command palette",
  description = "Search workspace navigation, surface presets, and actions using your keyboard.",
  searchLabel = "Search commands",
  searchPlaceholder = "Type a command, preset, or keyword...",
  emptyMessage = "No commands match",
  triggerLabel = "Open command palette",
  trigger,
  enableHotkey = false,
  closeOnSelect = true,
  container,
  className,
}: GlassCommandPaletteProps) {
  const baseId = React.useId()
  const inputId = `${baseId}-search`
  const listboxId = `${baseId}-listbox`

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const [query, setQuery] = React.useState("")
  const [activeIndex, setActiveIndex] = React.useState(-1)
  const [innerExecStatus, setInnerExecStatus] = React.useState("")
  const [outerAnnouncement, setOuterAnnouncement] = React.useState("")
  const [executionCount, setExecutionCount] = React.useState(0)

  const searchInputRef = React.useRef<HTMLInputElement>(null)
  const optionNodesRef = React.useRef<Map<string, HTMLDivElement>>(new Map())
  const previousActiveElementRef = React.useRef<HTMLElement | null>(null)
  const openedViaHotkeyRef = React.useRef(false)
  const announceRafRef = React.useRef<number | null>(null)

  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  const innerTone: InnerTone = tone === "clear" ? "dark" : tone

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!next) {
        setQuery("")
        setInnerExecStatus("")
      }
      if (!isControlled) {
        setUncontrolledOpen(next)
      }
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  React.useEffect(() => {
    if (!open) {
      setQuery("")
      setInnerExecStatus("")
    }
  }, [open])

  React.useEffect(() => {
    return () => {
      if (announceRafRef.current !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(announceRafRef.current)
      }
    }
  }, [])

  const { groupedCommands, orderedCommands } = React.useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const matched = !normalized
      ? commands
      : commands.filter((item) => {
          if (item.label.toLowerCase().includes(normalized)) return true
          if (item.group.toLowerCase().includes(normalized)) return true
          if (item.description?.toLowerCase().includes(normalized)) return true
          if (item.keywords?.some((kw) => kw.toLowerCase().includes(normalized))) {
            return true
          }
          return false
        })

    const groups = new Map<string, GlassCommandItem[]>()
    for (const item of matched) {
      const existing = groups.get(item.group)
      if (existing) {
        existing.push(item)
      } else {
        groups.set(item.group, [item])
      }
    }

    const ordered: GlassCommandItem[] = []
    const grouped: Array<
      [string, Array<{ item: GlassCommandItem; visualIndex: number }>]
    > = []

    for (const [groupName, items] of groups.entries()) {
      const entries = items.map((item) => {
        const visualIndex = ordered.length
        ordered.push(item)
        return { item, visualIndex }
      })
      grouped.push([groupName, entries])
    }

    return { groupedCommands: grouped, orderedCommands: ordered }
  }, [commands, query])

  React.useEffect(() => {
    if (!open) {
      setActiveIndex(-1)
      return
    }
    setActiveIndex(findFirstEnabledIndex(orderedCommands))
  }, [open, orderedCommands])

  const activeCommand =
    activeIndex >= 0 && activeIndex < orderedCommands.length
      ? orderedCommands[activeIndex]
      : undefined

  React.useEffect(() => {
    if (!open || !activeCommand) return
    const node = optionNodesRef.current.get(activeCommand.id)
    if (node && typeof node.scrollIntoView === "function") {
      node.scrollIntoView({ block: "nearest" })
    }
  }, [open, activeCommand])

  React.useEffect(() => {
    if (!enableHotkey) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.altKey ||
        event.shiftKey ||
        event.isComposing ||
        event.keyCode === 229
      ) {
        return
      }
      if (!(event.metaKey || event.ctrlKey)) return
      if (event.key.toLowerCase() !== "k") return

      if (!open) {
        if (isEditableTarget(event.target)) return
        if (hasOtherModalDialogOpen()) return
        previousActiveElementRef.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null
        openedViaHotkeyRef.current = true
        event.preventDefault()
        setOpen(true)
      } else {
        event.preventDefault()
        setOpen(false)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [enableHotkey, open, setOpen])

  const getOptionId = React.useCallback(
    (itemId: string) => `${baseId}-option-${itemId}`,
    [baseId]
  )

  const executeCommand = React.useCallback(
    (item: GlassCommandItem) => {
      if (item.disabled) return
      item.onSelect?.()
      onSelect?.(item)
      const nextCount = executionCount + 1
      setExecutionCount(nextCount)
      const message =
        nextCount === 1
          ? `Executed command: ${item.label}.`
          : `Executed command: ${item.label} (${nextCount}).`

      if (closeOnSelect) {
        setOpen(false)
        if (typeof window !== "undefined") {
          if (announceRafRef.current !== null) {
            window.cancelAnimationFrame(announceRafRef.current)
          }
          announceRafRef.current = window.requestAnimationFrame(() => {
            announceRafRef.current = null
            setOuterAnnouncement(message)
          })
        } else {
          setOuterAnnouncement(message)
        }
      } else {
        setInnerExecStatus(message)
      }
    },
    [closeOnSelect, executionCount, onSelect, setOpen]
  )

  const handleSearchKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (
    event
  ) => {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return

    if (event.key === "ArrowDown") {
      event.preventDefault()
      if (orderedCommands.length === 0) return
      const nextIdx =
        activeIndex < 0
          ? findFirstEnabledIndex(orderedCommands)
          : findNextEnabledIndex(orderedCommands, activeIndex, 1)
      setActiveIndex(nextIdx)
      return
    }

    if (event.key === "ArrowUp") {
      event.preventDefault()
      if (orderedCommands.length === 0) return
      const prevIdx =
        activeIndex < 0
          ? findLastEnabledIndex(orderedCommands)
          : findNextEnabledIndex(orderedCommands, activeIndex, -1)
      setActiveIndex(prevIdx)
      return
    }

    if (event.key === "Home") {
      if (query.length === 0 || event.ctrlKey || event.metaKey) {
        event.preventDefault()
        setActiveIndex(findFirstEnabledIndex(orderedCommands))
      }
      return
    }

    if (event.key === "End") {
      if (query.length === 0 || event.ctrlKey || event.metaKey) {
        event.preventDefault()
        setActiveIndex(findLastEnabledIndex(orderedCommands))
      }
      return
    }

    if (event.key === "Enter") {
      if (activeCommand && !activeCommand.disabled) {
        event.preventDefault()
        executeCommand(activeCommand)
      }
    }
  }

  const handleClearSearch = () => {
    setQuery("")
    setInnerExecStatus("")
    searchInputRef.current?.focus()
  }

  const hasResults = orderedCommands.length > 0
  const trimmedQuery = query.trim()
  const innerLiveStatus =
    innerExecStatus ||
    (hasResults
      ? `${orderedCommands.length} command${orderedCommands.length === 1 ? "" : "s"} available${trimmedQuery ? ` for ${trimmedQuery}` : ""}.`
      : `${emptyMessage}${trimmedQuery ? ` "${trimmedQuery}"` : ""}.`)

  const triggerElement =
    trigger === null
      ? null
      : (trigger ?? (
          <GlassButton variant="primary" size="lg" radius="full">
            <Command className="size-4" aria-hidden="true" />
            <span>{triggerLabel}</span>
            {enableHotkey ? (
              <kbd className="ml-1 hidden rounded-md border border-current/25 bg-current/10 px-1.5 py-0.5 font-mono text-[11px] font-medium sm:inline-block">
                ⌘K
              </kbd>
            ) : null}
          </GlassButton>
        ))

  return (
    <div
      data-slot="glass-command-palette"
      data-tone={tone}
      className={cn("inline-block max-w-full", className)}
    >
      <GlassDialog open={open} onOpenChange={setOpen}>
        {triggerElement !== null ? (
          <GlassDialogTrigger asChild>{triggerElement}</GlassDialogTrigger>
        ) : null}

        <GlassDialogContent
          tone={tone}
          size="lg"
          showCloseButton={false}
          container={container}
          glassClassName={cn(
            tone === "surface" &&
              "[&_[data-slot=glass-dialog-surface]]:bg-card/96",
            (tone === "dark" || tone === "clear") &&
              "[&_[data-slot=glass-dialog-surface]]:bg-black/78",
            tone === "light" &&
              "[&_[data-slot=glass-dialog-surface]]:bg-white/92"
          )}
          className={cn(
            "gap-3.5 p-4 sm:p-5",
            tone === "surface" && "text-card-foreground"
          )}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            searchInputRef.current?.focus()
          }}
          onEscapeKeyDown={(event) => {
            if (event.isComposing || event.keyCode === 229) {
              event.preventDefault()
            }
          }}
          onCloseAutoFocus={(event) => {
            if (openedViaHotkeyRef.current) {
              openedViaHotkeyRef.current = false
              const prev = previousActiveElementRef.current
              previousActiveElementRef.current = null
              if (
                prev &&
                prev.isConnected &&
                typeof prev.focus === "function"
              ) {
                event.preventDefault()
                prev.focus()
              }
            }
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <GlassDialogHeader className="min-w-0 flex-1 pr-0">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <GlassBadge staged variant="primary" size="sm" dot>
                  Command block
                </GlassBadge>
                {enableHotkey ? (
                  <GlassBadge staged variant="default" size="sm">
                    Cmd / Ctrl + K
                  </GlassBadge>
                ) : null}
              </div>
              <GlassDialogTitle>{title}</GlassDialogTitle>
              <GlassDialogDescription className={MUTED_TEXT_CLASSES[innerTone]}>
                {description}
              </GlassDialogDescription>
            </GlassDialogHeader>

            <GlassDialogClose
              type="button"
              aria-label="Close command palette"
              className={cn(
                "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none forced-colors:border-[ButtonText] forced-colors:focus-visible:outline-[Highlight]",
                BUTTON_OUTLINE_CLASSES[innerTone]
              )}
            >
              <X className="size-4" aria-hidden="true" />
            </GlassDialogClose>
          </div>

          <div className="p-1">
            <GlassLabel htmlFor={inputId} tone={innerTone} className="sr-only">
              {searchLabel}
            </GlassLabel>
            <div className="relative flex min-w-0 items-center">
              <Search
                className={cn(
                  "pointer-events-none absolute left-3.5 z-10 size-4",
                  MUTED_TEXT_CLASSES[innerTone]
                )}
                aria-hidden="true"
              />
              <GlassInput
                ref={searchInputRef}
                id={inputId}
                type="text"
                role="combobox"
                autoComplete="off"
                spellCheck={false}
                staged
                tone={innerTone}
                glassClassName={
                  innerTone === "surface" ? "border-input" : undefined
                }
                value={query}
                aria-label={searchLabel}
                aria-autocomplete="list"
                aria-expanded={hasResults}
                aria-controls={hasResults ? listboxId : undefined}
                aria-activedescendant={
                  hasResults && activeCommand
                    ? getOptionId(activeCommand.id)
                    : undefined
                }
                placeholder={searchPlaceholder}
                className="pl-10 pr-11"
                onChange={(event) => {
                  setQuery(event.target.value)
                  if (innerExecStatus) setInnerExecStatus("")
                }}
                onKeyDown={handleSearchKeyDown}
              />
              {query.length > 0 ? (
                <button
                  type="button"
                  aria-label="Clear search query"
                  onClick={handleClearSearch}
                  className={cn(
                    "absolute right-0 z-10 inline-flex size-11 cursor-pointer items-center justify-center rounded-xl border border-transparent transition-colors hover:bg-current/15 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current motion-reduce:transition-none",
                    MUTED_TEXT_CLASSES[innerTone]
                  )}
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          {hasResults ? (
            <div
              id={listboxId}
              role="listbox"
              aria-label="Available commands"
              className={cn(
                "flex max-h-[320px] min-w-0 flex-col gap-3 overflow-y-auto overscroll-contain rounded-2xl border p-2",
                DIVIDER_CLASSES[innerTone]
              )}
            >
              {groupedCommands.map(([groupName, entries], groupIdx) => {
                const groupLabelId = `${baseId}-group-${groupIdx}`
                return (
                  <div
                    key={groupName}
                    role="group"
                    aria-labelledby={groupLabelId}
                    className="flex min-w-0 flex-col gap-1"
                  >
                    <div
                      id={groupLabelId}
                      role="presentation"
                      className={cn(
                        "px-2.5 pt-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em]",
                        MUTED_TEXT_CLASSES[innerTone]
                      )}
                    >
                      {groupName}
                    </div>
                    {entries.map(({ item, visualIndex }) => {
                      const isActive = visualIndex === activeIndex
                      const isDisabled = Boolean(item.disabled)
                      return (
                        <div
                          key={item.id}
                          ref={(node) => {
                            if (node) {
                              optionNodesRef.current.set(item.id, node)
                            } else {
                              optionNodesRef.current.delete(item.id)
                            }
                          }}
                          id={getOptionId(item.id)}
                          role="option"
                          tabIndex={-1}
                          aria-selected={isActive}
                          aria-disabled={isDisabled ? true : undefined}
                          data-slot="glass-command-item"
                          data-active={isActive ? "true" : undefined}
                          data-disabled={isDisabled ? "" : undefined}
                          onMouseDown={(event) => {
                            event.preventDefault()
                          }}
                          onPointerMove={(event) => {
                            if (event.pointerType === "touch" || isDisabled) {
                              return
                            }
                            if (activeIndex !== visualIndex) {
                              setActiveIndex(visualIndex)
                            }
                          }}
                          onClick={() => {
                            if (!isDisabled) {
                              executeCommand(item)
                            }
                          }}
                          onKeyDown={(event) => {
                            if (
                              (event.key === "Enter" || event.key === " ") &&
                              !isDisabled
                            ) {
                              event.preventDefault()
                              executeCommand(item)
                            }
                          }}
                          className={cn(
                            "flex min-h-11 min-w-0 items-center justify-between gap-3 rounded-xl px-3 py-2 transition-colors motion-reduce:transition-none",
                            isDisabled
                              ? "cursor-not-allowed opacity-50"
                              : "cursor-pointer",
                            isActive && !isDisabled
                              ? OPTION_ACTIVE_CLASSES[innerTone]
                              : OPTION_IDLE_CLASSES[innerTone]
                          )}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-sans text-[14px] font-semibold leading-snug">
                              {item.label}
                            </p>
                            {item.description ? (
                              <p
                                className={cn(
                                  "truncate font-sans text-[12px] leading-snug",
                                  isActive && !isDisabled
                                    ? "text-current"
                                    : MUTED_TEXT_CLASSES[innerTone]
                                )}
                              >
                                {item.description}
                              </p>
                            ) : null}
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            {item.badge ? (
                              <GlassBadge
                                staged
                                variant={isDisabled ? "outline" : "default"}
                                size="sm"
                              >
                                {item.badge}
                              </GlassBadge>
                            ) : null}
                            {item.shortcut ? (
                              <kbd
                                className={cn(
                                  "rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium",
                                  KBD_CLASSES[innerTone]
                                )}
                              >
                                {item.shortcut}
                              </kbd>
                            ) : null}
                            {isActive && !isDisabled ? (
                              <CornerDownLeft
                                className="size-3.5 shrink-0 opacity-85"
                                aria-hidden="true"
                              />
                            ) : null}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          ) : (
            <div
              data-slot="glass-command-empty"
              className={cn(
                "flex min-w-0 flex-col items-center justify-center gap-3 rounded-2xl border px-4 py-8 text-center",
                DIVIDER_CLASSES[innerTone]
              )}
            >
              <p className="font-sans text-[14px] font-medium">
                {emptyMessage}
                {trimmedQuery ? ` "${trimmedQuery}"` : ""}.
              </p>
              <button
                type="button"
                onClick={handleClearSearch}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border px-4 py-2 font-sans text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none forced-colors:border-[ButtonText]",
                  BUTTON_OUTLINE_CLASSES[innerTone]
                )}
              >
                Clear search
              </button>
            </div>
          )}

          <div
            className={cn(
              "flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 font-mono text-[11px]",
              DIVIDER_CLASSES[innerTone],
              MUTED_TEXT_CLASSES[innerTone]
            )}
          >
            <span>↑↓ Navigate · Enter Run · Esc Close</span>
            <span>
              {orderedCommands.length} / {commands.length} commands
            </span>
          </div>

          <p
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="sr-only"
          >
            {innerLiveStatus}
          </p>
        </GlassDialogContent>
      </GlassDialog>

      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {outerAnnouncement}
      </p>
    </div>
  )
}
