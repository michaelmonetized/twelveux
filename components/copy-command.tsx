"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"

import { cn } from "@/lib/utils"

type CopyCommandProps = {
  command: string
  label?: string
  compact?: boolean
  className?: string
}

export function CopyCommand({
  command,
  label,
  compact = false,
  className,
}: CopyCommandProps) {
  const [copied, setCopied] = React.useState(false)
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
    } catch {
      const input = document.createElement("textarea")
      input.value = command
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

  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-2 rounded-xl border border-white/15 bg-black/35 text-white/90",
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
        onClick={() => void handleCopy()}
        aria-label={label ?? `Copy command: ${command}`}
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 font-sans text-[11px] font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          compact && "rounded-full px-2 py-0.5"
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
