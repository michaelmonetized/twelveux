"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

import { GlassBadge } from "../glass-badge"
import { GlassButton } from "../glass-button"
import { GlassInput, GlassLabel, GlassTextarea } from "../glass-input"
import {
  GlassSelect,
  GlassSelectContent,
  GlassSelectItem,
  GlassSelectTrigger,
  GlassSelectValue,
} from "../glass-select"
import {
  GlassSheet,
  GlassSheetClose,
  GlassSheetContent,
  GlassSheetDescription,
  GlassSheetFooter,
  GlassSheetHeader,
  GlassSheetTitle,
  GlassSheetTrigger,
  type GlassSheetSide,
  type GlassSheetTone,
} from "../glass-sheet"
import { GlassSwitch } from "../glass-switch"

export type GlassFormDrawerValues = {
  workspaceName: string
  channel: string
  notes: string
  liveRefraction: boolean
}

export type GlassFormDrawerProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  side?: GlassSheetSide
  tone?: GlassSheetTone
  title?: string
  description?: string
  badgeLabel?: string
  triggerLabel?: string
  submitLabel?: string
  cancelLabel?: string
  /** Optional custom trigger element (defaults to a `GlassButton`). */
  trigger?: React.ReactNode
  defaultValues?: Partial<GlassFormDrawerValues>
  onSubmit?: (values: GlassFormDrawerValues) => void
  container?: HTMLElement | null
  className?: string
}

const DEFAULT_VALUES: GlassFormDrawerValues = {
  workspaceName: "twelveux-studio",
  channel: "production",
  notes: "Refractive slide-over form block with zero nested WebGL contexts.",
  liveRefraction: true,
}

const ERROR_TONE_CLASSES = {
  dark: "text-rose-200",
  light: "text-rose-700",
  surface: "text-destructive",
} as const

export function GlassFormDrawer({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  side = "right",
  tone = "dark",
  title = "Workspace settings",
  description = "Configure refractive surface defaults and release channel without leaving the page.",
  badgeLabel = "Starter block",
  triggerLabel = "Open form drawer",
  submitLabel = "Save changes",
  cancelLabel = "Cancel",
  trigger,
  defaultValues,
  onSubmit,
  container,
  className,
}: GlassFormDrawerProps) {
  const formId = React.useId()
  const nameId = `${formId}-workspace-name`
  const nameErrorId = `${formId}-workspace-name-error`
  const channelId = `${formId}-channel`
  const notesId = `${formId}-notes`
  const refractionId = `${formId}-refraction`

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const [workspaceName, setWorkspaceName] = React.useState(
    defaultValues?.workspaceName ?? DEFAULT_VALUES.workspaceName
  )
  const [channel, setChannel] = React.useState(
    defaultValues?.channel ?? DEFAULT_VALUES.channel
  )
  const [notes, setNotes] = React.useState(
    defaultValues?.notes ?? DEFAULT_VALUES.notes
  )
  const [liveRefraction, setLiveRefraction] = React.useState(
    defaultValues?.liveRefraction ?? DEFAULT_VALUES.liveRefraction
  )
  const [nameError, setNameError] = React.useState<string | null>(null)
  const [statusMessage, setStatusMessage] = React.useState("")

  const nameInputRef = React.useRef<HTMLInputElement>(null)

  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (next) {
        setStatusMessage("")
      }
      if (!isControlled) {
        setUncontrolledOpen(next)
      }
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  const innerTone = tone === "clear" ? "dark" : tone
  const primaryFocusOutline =
    innerTone === "light"
      ? "focus-visible:outline-slate-900"
      : "focus-visible:outline-primary"

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault()
    const trimmedName = workspaceName.trim()
    if (!trimmedName) {
      setNameError("Enter a workspace slug before saving.")
      nameInputRef.current?.focus()
      return
    }
    setNameError(null)
    const values: GlassFormDrawerValues = {
      workspaceName: trimmedName,
      channel,
      notes: notes.trim(),
      liveRefraction,
    }
    onSubmit?.(values)
    setStatusMessage(`Saved settings for ${trimmedName} (${channel}).`)
    setOpen(false)
  }

  return (
    <div data-slot="glass-form-drawer" className={cn("inline-block", className)}>
      <GlassSheet open={open} onOpenChange={setOpen}>
        <GlassSheetTrigger asChild>
          {trigger ?? (
            <GlassButton variant="primary" size="lg" radius="full">
              {triggerLabel}
            </GlassButton>
          )}
        </GlassSheetTrigger>

        <GlassSheetContent side={side} tone={tone} size="default" container={container}>
          <GlassSheetHeader>
            <div className="mb-1 flex items-center gap-2">
              <GlassBadge staged variant="primary" size="sm" dot>
                {badgeLabel}
              </GlassBadge>
            </div>
            <GlassSheetTitle>{title}</GlassSheetTitle>
            <GlassSheetDescription>{description}</GlassSheetDescription>
          </GlassSheetHeader>

          <form
            noValidate
            onSubmit={handleSubmit}
            className="flex min-w-0 flex-1 flex-col gap-4"
          >
            <div className="grid min-w-0 grid-cols-1 gap-1.5">
              <GlassLabel htmlFor={nameId} tone={innerTone}>
                Workspace slug
              </GlassLabel>
              <GlassInput
                ref={nameInputRef}
                id={nameId}
                name="workspaceName"
                staged
                tone={innerTone}
                required
                value={workspaceName}
                aria-invalid={nameError ? true : undefined}
                aria-describedby={nameError ? nameErrorId : undefined}
                placeholder="twelveux-studio"
                onChange={(event) => {
                  setWorkspaceName(event.target.value)
                  if (nameError && event.target.value.trim()) {
                    setNameError(null)
                  }
                }}
              />
              {nameError ? (
                <p
                  id={nameErrorId}
                  role="alert"
                  className={cn(
                    "font-sans text-[12px] font-medium",
                    ERROR_TONE_CLASSES[innerTone]
                  )}
                >
                  {nameError}
                </p>
              ) : null}
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-1.5">
              <GlassLabel htmlFor={channelId} tone={innerTone}>
                Release channel
              </GlassLabel>
              <GlassSelect
                name="channel"
                value={channel}
                onValueChange={setChannel}
                tone={innerTone}
                staged
              >
                <GlassSelectTrigger id={channelId}>
                  <GlassSelectValue placeholder="Choose release channel" />
                </GlassSelectTrigger>
                <GlassSelectContent>
                  <GlassSelectItem value="production">Production</GlassSelectItem>
                  <GlassSelectItem value="preview">Preview</GlassSelectItem>
                  <GlassSelectItem value="canary">Canary</GlassSelectItem>
                </GlassSelectContent>
              </GlassSelect>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-1.5">
              <GlassLabel htmlFor={notesId} tone={innerTone}>
                Surface notes
              </GlassLabel>
              <GlassTextarea
                id={notesId}
                name="notes"
                staged
                tone={innerTone}
                rows={3}
                value={notes}
                placeholder="Describe optical presets or theme notes..."
                onChange={(event) => setNotes(event.target.value)}
              />
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-current/15 bg-current/5 px-3.5 py-2.5">
              <div className="min-w-0">
                <GlassLabel htmlFor={refractionId} tone={innerTone}>
                  Live WebGL refraction
                </GlassLabel>
                <p className="mt-0.5 font-mono text-[11px] opacity-90">
                  {liveRefraction ? "Enabled (shader active)" : "Frosted CSS fallback"}
                </p>
              </div>
              <GlassSwitch
                id={refractionId}
                name="liveRefraction"
                staged
                tone={innerTone}
                checked={liveRefraction}
                onCheckedChange={setLiveRefraction}
              />
            </div>

            <GlassSheetFooter>
              <GlassSheetClose asChild>
                <button
                  type="button"
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-current/25 bg-current/10 px-4 py-2 font-sans text-[13px] font-semibold text-current transition-colors hover:bg-current/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current motion-reduce:transition-none forced-colors:border-[ButtonText]"
                >
                  {cancelLabel}
                </button>
              </GlassSheetClose>
              <button
                type="submit"
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-primary px-5 py-2 font-sans text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none forced-colors:border forced-colors:border-[ButtonText]",
                  primaryFocusOutline
                )}
              >
                {submitLabel}
              </button>
            </GlassSheetFooter>
          </form>
        </GlassSheetContent>
      </GlassSheet>

      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {statusMessage}
      </p>
    </div>
  )
}
