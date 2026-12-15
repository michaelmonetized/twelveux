"use client"

import * as React from "react"

import { cropBackdropFromScene, findSceneImage } from "./capture"
import { GLASS_DEFAULTS, mergeGlassSettings, type GlassSettings } from "./defaults"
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
  const scheduleRenderRef = React.useRef<(() => void) | null>(null)
  const [stageStatus, setStageStatus] = React.useState<"active" | "fallback">("fallback")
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
    scheduleRenderRef.current?.()
  }, [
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
  ])

  React.useEffect(() => {
    const canvas = canvasRef.current
    const root = rootRef.current
    if (!canvas || !root) return
    const stage = canvas
    const host = root

    const forcedColorsQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(forced-colors: active)")
        : null
    if (forcedColorsQuery?.matches) {
      setStageStatus("fallback")
      return
    }

    let renderer: Renderer
    try {
      renderer = createGlassRenderer(stage)
      setStageStatus("active")
    } catch {
      setStageStatus("fallback")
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
    const pendingSceneLoads = new Map<HTMLImageElement, () => void>()

    function clearPendingSceneLoads() {
      for (const [img, handler] of pendingSceneLoads) {
        img.removeEventListener("load", handler)
      }
      pendingSceneLoads.clear()
    }

    function watchSceneLoad(el: HTMLElement) {
      const img = findSceneImage(el)
      if (!img || pendingSceneLoads.has(img)) return
      if (img.complete && img.naturalWidth > 0) return
      const onLoad = () => {
        pendingSceneLoads.delete(img)
        if (!disposed && !contextLost) scheduleRender()
      }
      pendingSceneLoads.set(img, onLoad)
      img.addEventListener("load", onLoad, { once: true })
    }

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
      raf = 0
      if (disposed || contextLost || document.hidden) return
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
        if (!shot) {
          watchSceneLoad(el)
          continue
        }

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
        const base = mergeGlassSettings(GLASS_DEFAULTS, settingsRef.current)
        const local: GlassSettings = {
          ...base,
          edgeWidth: base.edgeWidth * scale,
          falloff: base.falloff * scale,
        }

        const localMouse = {
          x: ((mouse.x - rect.left) / Math.max(rect.width, 1)) * w,
          y: ((rect.bottom - mouse.y) / Math.max(rect.height, 1)) * h,
        }

        renderer.draw(local, localMouse, { x, y, width: w, height: h })
      }
    }

    function scheduleRender() {
      if (disposed || contextLost || document.hidden || raf) return
      raf = window.requestAnimationFrame(renderFrame)
    }

    function cancelScheduledRender() {
      if (raf) {
        window.cancelAnimationFrame(raf)
        raf = 0
      }
    }

    scheduleRenderRef.current = scheduleRender

    function onPointerMove(event: PointerEvent) {
      if (reducedMotion || disposed || contextLost) return
      mouse.x = event.clientX
      mouse.y = event.clientY
      scheduleRender()
    }

    function onResize() {
      sizeCanvas()
      scheduleRender()
    }

    function onScrollOrInteract() {
      scheduleRender()
    }

    function onVisibilityChange() {
      if (document.hidden) cancelScheduledRender()
      else scheduleRender()
    }

    function onMotionChange(event: MediaQueryListEvent) {
      reducedMotion = event.matches
      scheduleRender()
    }

    function onContextLost(event: Event) {
      event.preventDefault()
      contextLost = true
      cancelScheduledRender()
      setStageStatus("fallback")
    }

    function onContextRestored() {
      if (disposed) return
      try {
        renderer = createGlassRenderer(stage)
      } catch {
        contextLost = true
        setStageStatus("fallback")
        return
      }
      contextLost = false
      lastUploadedSdfKey = ""
      setStageStatus("active")
      sizeCanvas()
      scheduleRender()
    }

    sizeCanvas()
    scheduleRender()

    const mutations =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            scheduleRender()
          })
        : null
    mutations?.observe(host, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "data-glass-face"],
    })

    stage.addEventListener("webglcontextlost", onContextLost)
    stage.addEventListener("webglcontextrestored", onContextRestored)
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    window.addEventListener("resize", onResize, { passive: true })
    window.addEventListener("scroll", onScrollOrInteract, { passive: true, capture: true })
    host.addEventListener("click", onScrollOrInteract)
    document.addEventListener("visibilitychange", onVisibilityChange)
    reducedMotionQuery?.addEventListener("change", onMotionChange)

    return () => {
      disposed = true
      scheduleRenderRef.current = null
      cancelScheduledRender()
      clearPendingSceneLoads()
      mutations?.disconnect()
      stage.removeEventListener("webglcontextlost", onContextLost)
      stage.removeEventListener("webglcontextrestored", onContextRestored)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("resize", onResize)
      window.removeEventListener("scroll", onScrollOrInteract, true)
      host.removeEventListener("click", onScrollOrInteract)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      reducedMotionQuery?.removeEventListener("change", onMotionChange)
      renderer.destroy()
    }
  }, [])

  return (
    <div ref={rootRef} data-glass-stage={stageStatus} className={className}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={
          stageStatus === "fallback"
            ? "pointer-events-none fixed inset-0 z-[1] hidden forced-colors:hidden"
            : "pointer-events-none fixed inset-0 z-[1] block forced-colors:hidden"
        }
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
