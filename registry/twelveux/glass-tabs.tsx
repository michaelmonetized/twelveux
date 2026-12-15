"use client"

import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"

import { cn } from "@/lib/utils"

import { mergeGlassSettings, type GlassSettings } from "./glass/defaults"
import { Glass } from "./glass/glass"

export const GLASS_TABS_DEFAULTS = {
  ior: 1.6,
  chromatic: 0.06,
  edgeWidth: 16,
  specPower: 50,
  specIntensity: 0.85,
  fresnelIntensity: 1.0,
  blur: 1.4,
  split: 0.1,
  splitAngle: 130,
  falloff: 36,
} as const satisfies GlassSettings

export type GlassTabsTone = "dark" | "light" | "surface"
export type GlassTabsSize = "sm" | "default" | "lg"

type GlassTabsContextValue = {
  tone: GlassTabsTone
  size: GlassTabsSize
  orientation: "horizontal" | "vertical"
}

const GlassTabsContext = React.createContext<GlassTabsContextValue>({
  tone: "dark",
  size: "default",
  orientation: "horizontal",
})

const SHELL_TONE_CLASSES: Record<GlassTabsTone, string> = {
  dark: "border border-white/25 forced-colors:border-[CanvasText]",
  light: "border border-white/65 forced-colors:border-[CanvasText]",
  surface: "border border-border/80 forced-colors:border-[CanvasText]",
}

const SURFACE_TONE_CLASSES: Record<GlassTabsTone, string> = {
  dark: "bg-black/60 text-white",
  light: "bg-white/85 text-slate-900",
  surface: "bg-card/90 text-card-foreground",
}

const TRIGGER_TONE_CLASSES: Record<GlassTabsTone, string> = {
  dark: "text-white/85 hover:bg-white/10 hover:text-white data-[state=active]:bg-white data-[state=active]:text-slate-950",
  light:
    "text-slate-800 hover:bg-slate-900/10 hover:text-slate-950 data-[state=active]:bg-slate-900 data-[state=active]:text-white",
  surface:
    "text-card-foreground/85 hover:bg-foreground/10 hover:text-card-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground",
}

const TRIGGER_SIZE_CLASSES: Record<GlassTabsSize, string> = {
  sm: "min-h-9 px-3 py-1 text-[12px]",
  default: "min-h-9 px-3.5 py-1.5 text-[13px]",
  lg: "min-h-10 px-4.5 py-2 text-[14px]",
}

export type GlassTabsProps = React.ComponentProps<typeof TabsPrimitive.Root> & {
  tone?: GlassTabsTone
  size?: GlassTabsSize
}

export function GlassTabs({
  className,
  tone = "dark",
  size = "default",
  orientation = "horizontal",
  ...props
}: GlassTabsProps) {
  const ctx = React.useMemo(
    () => ({ tone, size, orientation }),
    [tone, size, orientation]
  )

  return (
    <GlassTabsContext.Provider value={ctx}>
      <TabsPrimitive.Root
        data-slot="glass-tabs"
        data-tone={tone}
        orientation={orientation}
        className={cn(
          "flex gap-3",
          orientation === "vertical"
            ? "flex-col sm:flex-row sm:items-start"
            : "flex-col",
          className
        )}
        {...props}
      />
    </GlassTabsContext.Provider>
  )
}

export type GlassTabsListProps = React.ComponentProps<typeof TabsPrimitive.List> & {
  tone?: GlassTabsTone
  size?: GlassTabsSize
  fullWidth?: boolean
  glass?: Partial<GlassSettings>
  glassClassName?: string
}

export function GlassTabsList({
  className,
  glassClassName,
  tone,
  size,
  fullWidth = false,
  glass,
  ...props
}: GlassTabsListProps) {
  const parent = React.useContext(GlassTabsContext)
  const resolvedTone = tone ?? parent.tone
  const resolvedSize = size ?? parent.size
  const orientation = parent.orientation
  const settings = mergeGlassSettings(GLASS_TABS_DEFAULTS, glass)

  const ctx = React.useMemo(
    () => ({ tone: resolvedTone, size: resolvedSize, orientation }),
    [resolvedTone, resolvedSize, orientation]
  )

  return (
    <GlassTabsContext.Provider value={ctx}>
      <Glass
        {...settings}
        data-glass-primitive="tabs-list"
        data-tone={resolvedTone}
        data-orientation={orientation}
        className={cn(
          fullWidth ? "flex w-full" : "inline-flex max-w-full",
          orientation === "vertical" ? "rounded-2xl" : "rounded-full",
          "bg-transparent shadow-[0_14px_36px_-8px_rgba(0,0,0,0.45)] data-[glass-fallback=true]:backdrop-blur-md",
          SHELL_TONE_CLASSES[resolvedTone],
          glassClassName
        )}
      >
        <TabsPrimitive.List
          data-slot="glass-tabs-list"
          data-tone={resolvedTone}
          className={cn(
            "flex w-full items-center gap-1 p-1",
            orientation === "vertical"
              ? "flex-col items-stretch rounded-2xl"
              : "flex-row overflow-x-auto rounded-full",
            SURFACE_TONE_CLASSES[resolvedTone],
            className
          )}
          {...props}
        />
      </Glass>
    </GlassTabsContext.Provider>
  )
}

export type GlassTabsTriggerProps = React.ComponentProps<
  typeof TabsPrimitive.Trigger
>

export function GlassTabsTrigger({
  className,
  ...props
}: GlassTabsTriggerProps) {
  const { tone, size, orientation } = React.useContext(GlassTabsContext)

  return (
    <TabsPrimitive.Trigger
      data-slot="glass-tabs-trigger"
      data-tone={tone}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap font-sans font-medium transition-colors motion-reduce:transition-none",
        "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current forced-colors:focus-visible:outline-[Highlight]",
        "data-[state=active]:font-semibold data-[state=active]:shadow-xs forced-colors:data-[state=active]:border forced-colors:data-[state=active]:border-[Highlight] forced-colors:data-[state=active]:underline forced-colors:data-[state=active]:decoration-2",
        "disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        orientation === "vertical"
          ? "w-full justify-start rounded-xl"
          : "shrink-0 justify-center rounded-full",
        TRIGGER_TONE_CLASSES[tone],
        TRIGGER_SIZE_CLASSES[size],
        className
      )}
      {...props}
    />
  )
}

export type GlassTabsContentProps = React.ComponentProps<
  typeof TabsPrimitive.Content
> & {
  tone?: GlassTabsTone
  glass?: boolean | Partial<GlassSettings>
  glassClassName?: string
}

export function GlassTabsContent({
  className,
  glassClassName,
  tone,
  glass = false,
  children,
  ...props
}: GlassTabsContentProps) {
  const parent = React.useContext(GlassTabsContext)
  const resolvedTone = tone ?? parent.tone

  if (!glass) {
    return (
      <TabsPrimitive.Content
        data-slot="glass-tabs-content"
        className={cn(
          "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=inactive]:hidden",
          className
        )}
        {...props}
      >
        {children}
      </TabsPrimitive.Content>
    )
  }

  const panelSettings = mergeGlassSettings(
    GLASS_TABS_DEFAULTS,
    typeof glass === "object" ? glass : undefined
  )

  return (
    <TabsPrimitive.Content
      data-slot="glass-tabs-content"
      data-glass-panel="true"
      className={cn(
        "rounded-[24px] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=inactive]:hidden",
        className
      )}
      {...props}
    >
      <Glass
        {...panelSettings}
        data-glass-primitive="tabs-content"
        data-tone={resolvedTone}
        className={cn(
          "rounded-[24px] bg-transparent shadow-[0_18px_44px_-10px_rgba(0,0,0,0.45)] data-[glass-fallback=true]:backdrop-blur-md",
          SHELL_TONE_CLASSES[resolvedTone],
          glassClassName
        )}
      >
        <div
          data-slot="glass-tabs-panel"
          data-tone={resolvedTone}
          className={cn(
            "flex flex-col gap-3 p-5 sm:p-6",
            SURFACE_TONE_CLASSES[resolvedTone]
          )}
        >
          {children}
        </div>
      </Glass>
    </TabsPrimitive.Content>
  )
}
