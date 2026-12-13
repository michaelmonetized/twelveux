"use client"

import * as React from "react"

import { cropBackdropFromScene } from "./capture"
import { GLASS_DEFAULTS, type GlassSettings } from "./defaults"
import { readRadii } from "./radii"
import { writeShapeSdf } from "./sdf"
import { createGlassRenderer } from "./webgl"

type Renderer = ReturnType<typeof createGlassRenderer>

const MAX_SDF_CACHE_ENTRIES = 64

/**
 * Shared glass stage
 *
 * One WebGL context draws every `[data-glass-face]` on the page.
 * Browsers cap WebGL contexts around 8–16, so a kit of controls
 * cannot each own a renderer.
 */
export function GlassStage({
  children,
  className,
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
}: React.PropsWithChildren<{ className?: string } & Partial<GlassSettings>>) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const settingsRef = React.useRef<Partial<GlassSettings>>({})
  settingsRef.current = {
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

  React.useEffect(() => {
    const canvas = canvasRef.current
    const root = rootRef.current
    if (!canvas || !root) return
    const stage = canvas
    const host = root

    const forcedColors =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(forced-colors: active)").matches
    if (forcedColors) return

    let renderer: Renderer
    try {
      renderer = createGlassRenderer(stage)
    } catch {
      return
    }

    const reducedMotionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null
    let reducedMotion = reducedMotionQuery?.matches ?? false

    const scratchCanvas = document.createElement("canvas")
    const mouse = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.3 }
    let raf = 0
    let disposed = false
    let contextLost = false
    let lastUploadedSdfKey = ""
    const sdfCache = new Map<string, Float32Array>()

    function sizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.max(1, window.innerWidth)
      const height = Math.max(1, window.innerHeight)
      stage.width = Math.max(1, Math.round(width * dpr))
      stage.height = Math.max(1, Math.round(height * dpr))
      stage.style.width = `${width}px`
      stage.style.height = `${height}px`
    }

    function getSdf(key: string, w: number, h: number, radii: ReturnType<typeof readRadii>) {
      const cached = sdfCache.get(key)
      if (cached) {
        sdfCache.delete(key)
        sdfCache.set(key, cached)
        return cached
      }
      const next = new Float32Array(w * h * 4)
      writeShapeSdf(next, w, h, radii)
      sdfCache.set(key, next)
      if (sdfCache.size > MAX_SDF_CACHE_ENTRIES) {
        const oldest = sdfCache.keys().next().value
        if (oldest !== undefined) sdfCache.delete(oldest)
      }
      return next
    }

    function renderFrame() {
      if (disposed || contextLost) return
      const dpr = stage.width / Math.max(window.innerWidth, 1)
      renderer.clear()

      const faces = host.querySelectorAll<HTMLElement>("[data-glass-face]")
      for (const el of faces) {
        const rect = el.getBoundingClientRect()
        if (rect.width < 2 || rect.height < 2) continue
        if (rect.bottom < 0 || rect.top > window.innerHeight) continue
        if (rect.right < 0 || rect.left > window.innerWidth) continue

        const w = Math.max(1, Math.round(rect.width * dpr))
        const h = Math.max(1, Math.round(rect.height * dpr))
        const x = Math.round(rect.left * dpr)
        const y = Math.round((window.innerHeight - rect.bottom) * dpr)

        const shot = cropBackdropFromScene(el, w, h, scratchCanvas)
        if (!shot) continue

        const radii = readRadii(el, w, h)
        const key = `${w}x${h}:${Math.round(radii.tl)},${Math.round(radii.tr)},${Math.round(radii.br)},${Math.round(radii.bl)}`
        if (key !== lastUploadedSdfKey) {
          const sdf = getSdf(key, w, h, radii)
          renderer.setSdfData(w, h, sdf)
          lastUploadedSdfKey = key
        }
        try {
          renderer.setBackdrop(shot)
        } catch {
          continue
        }

        const minSide = Math.min(rect.width, rect.height)
        const scale = Math.max(0.12, minSide / 180)
        const base = { ...GLASS_DEFAULTS, ...settingsRef.current }
        const local: GlassSettings = {
          ...base,
          edgeWidth: (settingsRef.current.edgeWidth ?? GLASS_DEFAULTS.edgeWidth) * scale,
          falloff: (settingsRef.current.falloff ?? GLASS_DEFAULTS.falloff) * scale,
        }

        const localMouse = {
          x: ((mouse.x - rect.left) / Math.max(rect.width, 1)) * w,
          y: ((rect.bottom - mouse.y) / Math.max(rect.height, 1)) * h,
        }

        renderer.draw(local, localMouse, { x, y, width: w, height: h })
      }
    }

    function startLoop() {
      if (disposed || contextLost || raf || reducedMotion || document.hidden) return
      const tick = () => {
        if (disposed || contextLost || reducedMotion || document.hidden) {
          raf = 0
          return
        }
        renderFrame()
        raf = window.requestAnimationFrame(tick)
      }
      raf = window.requestAnimationFrame(tick)
    }

    function stopLoop() {
      if (raf) {
        window.cancelAnimationFrame(raf)
        raf = 0
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (reducedMotion) return
      mouse.x = event.clientX
      mouse.y = event.clientY
    }

    function onResize() {
      sizeCanvas()
      if (reducedMotion) renderFrame()
    }

    function onReducedStaticRedraw() {
      if (reducedMotion) window.requestAnimationFrame(renderFrame)
    }

    function onVisibilityChange() {
      if (document.hidden) stopLoop()
      else if (reducedMotion) renderFrame()
      else startLoop()
    }

    function onMotionChange(event: MediaQueryListEvent) {
      reducedMotion = event.matches
      if (reducedMotion) {
        stopLoop()
        renderFrame()
      } else {
        startLoop()
      }
    }

    function onContextLost(event: Event) {
      event.preventDefault()
      contextLost = true
      stopLoop()
    }

    function onContextRestored() {
      if (disposed) return
      try {
        renderer = createGlassRenderer(stage)
      } catch {
        contextLost = true
        return
      }
      contextLost = false
      lastUploadedSdfKey = ""
      sizeCanvas()
      if (reducedMotion) renderFrame()
      else startLoop()
    }

    sizeCanvas()
    if (reducedMotion) {
      window.requestAnimationFrame(renderFrame)
    } else {
      startLoop()
    }

    stage.addEventListener("webglcontextlost", onContextLost)
    stage.addEventListener("webglcontextrestored", onContextRestored)
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    window.addEventListener("resize", onResize)
    window.addEventListener("scroll", onReducedStaticRedraw, { passive: true })
    host.addEventListener("click", onReducedStaticRedraw)
    document.addEventListener("visibilitychange", onVisibilityChange)
    reducedMotionQuery?.addEventListener("change", onMotionChange)

    return () => {
      disposed = true
      stopLoop()
      stage.removeEventListener("webglcontextlost", onContextLost)
      stage.removeEventListener("webglcontextrestored", onContextRestored)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("resize", onResize)
      window.removeEventListener("scroll", onReducedStaticRedraw)
      host.removeEventListener("click", onReducedStaticRedraw)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      reducedMotionQuery?.removeEventListener("change", onMotionChange)
      renderer.destroy()
    }
  }, [])

  return (
    <div ref={rootRef} className={className}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] block"
      />
      <div className="relative z-[2]">{children}</div>
    </div>
  )
}

export function GlassFace({
  className,
  children,
  as: Tag = "div",
  ...props
}: React.ComponentProps<"div"> & { as?: "div" | "span" }) {
  return (
    <Tag data-glass-face data-slot="glass" className={className} {...props}>
      {children}
    </Tag>
  )
}
