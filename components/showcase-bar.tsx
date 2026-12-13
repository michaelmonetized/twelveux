"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { CopyCommand } from "@/components/copy-command"
import { SITE_URL } from "@/lib/registry-meta"

export function ShowcaseBar({ variant }: { variant: "og" | "glass" }) {
  const command = `npx shadcn@latest add ${SITE_URL}/r/og.json`
  const badge = variant === "glass" ? "Glass Kit (installs og + glass)" : "OG Chrome (installs og + glass)"

  return (
    <div className="relative z-30 border-b border-white/10 bg-[#11111b]/90 px-4 py-2.5 text-[#cdd6f4] backdrop-blur-md">
      <div className="mx-auto flex max-w-[1080px] flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 font-sans text-[13px]">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-medium text-white hover:text-[#89b4fa]"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Playground</span>
          </Link>
          <Link href="/docs" className="text-[#a6adc8] hover:text-white">
            Docs
          </Link>
          <Link href="/#waitlist" className="text-[#a6adc8] hover:text-white">
            Pro / Team notify
          </Link>
          <span className="hidden font-mono text-[11px] text-[#a6adc8] md:inline">
            {badge}
          </span>
        </div>
        <CopyCommand
          command={command}
          compact
          label="Copy OG showcase install command"
          className="max-w-full sm:max-w-[440px]"
        />
      </div>
    </div>
  )
}
