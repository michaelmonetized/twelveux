"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

import { GLASS_DEFAULTS, type GlassSettings } from "./defaults"
import { useGlassRuntime, useGlassVisibility } from "./use-glass"

export type GlassProps = React.ComponentProps<"div"> & Partial<GlassSettings>

export { GLASS_DEFAULTS } from "./defaults"

export function Glass({
  ref,
  className,
  children,
  ior = GLASS_DEFAULTS.ior,
  chromatic = GLASS_DEFAULTS.chromatic,
  edgeWidth = GLASS_DEFAULTS.edgeWidth,
  specPower = GLASS_DEFAULTS.specPower,
  specIntensity = GLASS_DEFAULTS.specIntensity,
  fresnelIntensity = GLASS_DEFAULTS.fresnelIntensity,
  blur = GLASS_DEFAULTS.blur,
  split = GLASS_DEFAULTS.split,
  splitAngle = GLASS_DEFAULTS.splitAngle,
  falloff = GLASS_DEFAULTS.falloff,
  ...props
}: GlassProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const active = useGlassVisibility(rootRef)
  const [fallback, setFallback] = React.useState(false)

  const setRootRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node
      if (typeof ref === "function") {
        const cleanup = ref(node)
        if (typeof cleanup === "function") {
          return () => {
            rootRef.current = null
            cleanup()
          }
        }
      } else if (ref) {
        ref.current = node
      }
    },
    [ref]
  )

  const settings = {
    ior,
    chromatic,
    edgeWidth,
    specPower,
    specIntensity,
    fresnelIntensity,
    blur,
    split,
    splitAngle,
    falloff,
  }

  useGlassRuntime(rootRef, canvasRef, settings, undefined, {
    enabled: active,
    onFallback: setFallback,
  })

  return (
    <div
      {...props}
      ref={setRootRef}
      data-slot="glass"
      data-glass-fallback={fallback ? "true" : undefined}
      className={cn(
        "relative overflow-hidden",
        fallback && "border border-white/25 bg-white/15 backdrop-blur-md",
        className
      )}
    >
      {active ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 block size-full forced-colors:hidden",
            fallback && "hidden"
          )}
        />
      ) : null}
      {children != null ? <div className="relative z-10 h-full w-full">{children}</div> : null}
    </div>
  )
}
