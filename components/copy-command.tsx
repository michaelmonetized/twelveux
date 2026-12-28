"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"

import { cn } from "@/lib/utils"

function useCopyText(text: string) {
  const [copied, setCopied] = React.useState(false)
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      const input = document.createElement("textarea")
      input.value = text
      input.setAttribute("readonly", "")
      input.style.position = "absolute"
      input.style.left = "-9999px"
      document.body.appendChild(input)
      input.select()
      try {
        document.execCommand("copy")
        setCopied(true)
      } finally {
        document.body.removeChild(input)
      }
    }
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setCopied(false), 1800)
  }

  return { copied, copy }
}

type CopyCommandProps = {
  command: string
  label?: string
  compact?: boolean
  touchTarget?: boolean
  className?: string
}

export function CopyCommand({
  command,
  label,
  compact = false,
  touchTarget = false,
  className,
}: CopyCommandProps) {
  const { copied, copy } = useCopyText(command)

  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-2 rounded-xl border border-white/15 bg-black/35 text-white/90 [[data-docs-preview-theme=light]_&]:border-input [[data-docs-preview-theme=light]_&]:bg-[#181825] [[data-docs-preview-theme=light]_&]:text-[#cdd6f4]",
        compact ? "rounded-full px-3 py-1.5" : "px-3.5 py-2",
        className
      )}
    >
      <code
        className={cn(
          "min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono leading-normal",
          compact ? "text-[11px]" : "text-[12px]"
        )}
      >
        {command}
      </code>
      <button
        type="button"
        onClick={() => void copy()}
        aria-label={label ?? `Copy command: ${command}`}
        className={cn(
          "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 font-sans text-[11px] font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [[data-docs-preview-theme=light]_&]:border-[#6c7086] [[data-docs-preview-theme=light]_&]:bg-[#313244] [[data-docs-preview-theme=light]_&]:text-[#cdd6f4] [[data-docs-preview-theme=light]_&]:hover:bg-[#45475a] [[data-docs-preview-theme=light]_&]:focus-visible:outline-[#89b4fa]",
          compact && !touchTarget && "min-h-6 rounded-full px-2.5 py-0.5",
          touchTarget && "min-h-11 min-w-11 justify-center px-3.5 text-[12px]"
        )}
      >
        {copied ? (
          <>
            <Check className="size-3.5 text-[#a6e3a1]" aria-hidden="true" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="size-3.5" aria-hidden="true" />
            <span>Copy</span>
          </>
        )}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </div>
  )
}

type CopySnippetButtonProps = {
  snippet: string
  label?: string
  buttonText?: string
  copiedText?: string
  className?: string
}

export function CopySnippetButton({
  snippet,
  label = "Copy code snippet",
  buttonText = "Copy",
  copiedText = "Copied",
  className,
}: CopySnippetButtonProps) {
  const { copied, copy } = useCopyText(snippet)

  return (
    <>
      <button
        type="button"
        aria-label={label}
        onClick={() => void copy()}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1 font-sans text-[12px] font-medium text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [[data-docs-preview-theme=light]_&]:border-input [[data-docs-preview-theme=light]_&]:bg-secondary [[data-docs-preview-theme=light]_&]:text-secondary-foreground [[data-docs-preview-theme=light]_&]:hover:bg-muted",
          className
        )}
      >
        {copied ? (
          <>
            <Check className="size-3.5 text-[#a6e3a1]" aria-hidden="true" />
            <span>{copiedText}</span>
          </>
        ) : (
          <>
            <Copy className="size-3.5" aria-hidden="true" />
            <span>{buttonText}</span>
          </>
        )}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? `${copiedText} to clipboard` : ""}
      </span>
    </>
  )
}
