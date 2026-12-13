"use client"

import * as React from "react"

import { captureBackdrop, cropBackdropFromScene } from "./capture"
import type { GlassSettings } from "./defaults"
import { readRadii } from "./radii"
import { createGlassRenderer } from "./webgl"

type WriteSdf = (out: Float32Array, width: number, height: number, root: HTMLElement) => void

export function useGlassVisibility(rootRef: React.RefObject<HTMLElement | null>) {
  const [active, setActive] = React.useState(false)

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (typeof IntersectionObserver === "undefined") {
      setActive(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setActive(entry.isIntersecting)
      },
      { rootMargin: "250px 0px" }
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [rootRef])

  return active
}

export function useGlassRuntime(
  rootRef: React.RefObject<HTMLElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  settings: GlassSettings,
  writeSdf?: WriteSdf,
  options?: {
    enabled?: boolean
    onFallback?: (fallback: boolean) => void
  }
) {
  const settingsRef = React.useRef(settings)
  settingsRef.current = settings
  const writeSdfRef = React.useRef(writeSdf)
  writeSdfRef.current = writeSdf
  const onFallbackRef = React.useRef(options?.onFallback)
  onFallbackRef.current = options?.onFallback
  const drawOnceRef = React.useRef<(() => void) | null>(null)
  const enabled = options?.enabled ?? true

  React.useEffect(() => {
    drawOnceRef.current?.()
  }, [
    settings.ior,
    settings.chromatic,
    settings.edgeWidth,
    settings.specPower,
    settings.specIntensity,
    settings.fresnelIntensity,
    settings.blur,
    settings.split,
    settings.splitAngle,
    settings.falloff,
  ])

  React.useEffect(() => {
    if (!enabled) return
    if (!rootRef.current || !canvasRef.current) return
    const root: HTMLElement = rootRef.current
    const canvas: HTMLCanvasElement = canvasRef.current

    const forcedColors =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(forced-colors: active)").matches
    if (forcedColors) {
      onFallbackRef.current?.(true)
      return
    }

    let renderer: ReturnType<typeof createGlassRenderer>
    try {
      renderer = createGlassRenderer(canvas)
      onFallbackRef.current?.(false)
    } catch {
      onFallbackRef.current?.(true)
      return
    }

    const reducedMotionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null
    let reducedMotion = reducedMotionQuery?.matches ?? false

    const scratchCanvas = document.createElement("canvas")
    const mouse = { x: 0, y: 0 }
    let raf = 0
    let scrollTimer = 0
    let capturing = false
    let disposed = false
    let contextLost = false
    let lastSdfKey = ""
    let lastBackdropKey = ""

    function applySdf(force = false) {
      if (disposed || contextLost) return
      const width = canvas.width
      const height = canvas.height
      if (writeSdfRef.current) {
        const fontStatus = document.fonts?.status ?? "loaded"
        const key = `text:${width}x${height}:${fontStatus}:${root.textContent ?? ""}`
        if (!force && key === lastSdfKey) return
        lastSdfKey = key
        const data = new Float32Array(width * height * 4)
        writeSdfRef.current(data, width, height, root)
        renderer.setSdfData(width, height, data)
        return
      }
      const radii = readRadii(root, width, height)
      const key = `shape:${width}x${height}:${Math.round(radii.tl)},${Math.round(radii.tr)},${Math.round(radii.br)},${Math.round(radii.bl)}`
      if (!force && key === lastSdfKey) return
      lastSdfKey = key
      renderer.setSdf(width, height, radii)
    }

    function sizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.max(1, root.clientWidth)
      const height = Math.max(1, root.clientHeight)
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      mouse.x = canvas.width * 0.5
      mouse.y = canvas.height * 0.72
      lastBackdropKey = ""
      applySdf()
    }

    function applySceneBackdrop(force = false) {
      if (disposed || contextLost) return false
      const rect = root.getBoundingClientRect()
      const key = `${Math.round(rect.left)},${Math.round(rect.top)},${Math.round(rect.width)},${Math.round(rect.height)}:${canvas.width}x${canvas.height}`
      if (!force && key === lastBackdropKey) {
        return Boolean(root.closest("[data-glass-over-scene]"))
      }
      const shot = cropBackdropFromScene(root, canvas.width, canvas.height, scratchCanvas)
      if (!shot) return false
      try {
        renderer.setBackdrop(shot)
        lastBackdropKey = key
        return true
      } catch {
        return false
      }
    }

    function renderSingleFrame() {
      if (disposed || contextLost) return
      applySceneBackdrop()
      renderer.draw(settingsRef.current, mouse)
    }

    drawOnceRef.current = () => {
      if (reducedMotion) renderSingleFrame()
    }

    async function recapture() {
      if (disposed || capturing || contextLost) return
      if (applySceneBackdrop(true)) {
        if (reducedMotion) renderSingleFrame()
        return
      }
      capturing = true
      try {
        const shot = await captureBackdrop(root)
        if (!disposed && !contextLost && shot) {
          try {
            renderer.setBackdrop(shot)
            if (reducedMotion) renderSingleFrame()
          } catch {
            // Ignore cross-origin canvas upload failure
          }
        }
      } catch {
        // Ignore transient DOM capture errors
      } finally {
        capturing = false
      }
    }

    function onScroll() {
      if (disposed || contextLost) return
      if (applySceneBackdrop(true)) {
        if (reducedMotion) renderSingleFrame()
        return
      }
      window.clearTimeout(scrollTimer)
      scrollTimer = window.setTimeout(() => {
        void recapture()
      }, 150)
    }

    function onPointerMove(event: PointerEvent) {
      if (reducedMotion) return
      const rect = canvas.getBoundingClientRect()
      if (rect.width < 1 || rect.height < 1) return
      mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width
      mouse.y = ((rect.bottom - event.clientY) / rect.height) * canvas.height
    }

    function startLoop() {
      if (disposed || contextLost || raf || reducedMotion || document.hidden) return
      const tick = () => {
        if (disposed || contextLost || reducedMotion || document.hidden) {
          raf = 0
          return
        }
        applySceneBackdrop()
        renderer.draw(settingsRef.current, mouse)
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

    function onVisibilityChange() {
      if (document.hidden) {
        stopLoop()
      } else if (reducedMotion) {
        renderSingleFrame()
      } else {
        startLoop()
      }
    }

    function onMotionChange(event: MediaQueryListEvent) {
      reducedMotion = event.matches
      if (reducedMotion) {
        stopLoop()
        renderSingleFrame()
      } else {
        startLoop()
      }
    }

    function onContextLost(event: Event) {
      event.preventDefault()
      contextLost = true
      stopLoop()
      onFallbackRef.current?.(true)
    }

    function onContextRestored() {
      if (disposed) return
      try {
        renderer = createGlassRenderer(canvas)
      } catch {
        contextLost = true
        onFallbackRef.current?.(true)
        return
      }
      contextLost = false
      lastSdfKey = ""
      lastBackdropKey = ""
      onFallbackRef.current?.(false)
      sizeCanvas()
      void recapture()
      if (reducedMotion) renderSingleFrame()
      else startLoop()
    }

    sizeCanvas()
    void recapture()
    if (reducedMotion) {
      renderSingleFrame()
    } else {
      startLoop()
    }

    const settled = window.setTimeout(() => {
      if (disposed || contextLost) return
      applySdf()
      void recapture()
    }, 600)

    const fonts = document.fonts?.ready.then(() => {
      if (disposed || contextLost) return
      applySdf(true)
      void recapture()
    })

    const resize = new ResizeObserver(() => {
      sizeCanvas()
      void recapture()
      if (reducedMotion) renderSingleFrame()
    })
    resize.observe(root)

    canvas.addEventListener("webglcontextlost", onContextLost)
    canvas.addEventListener("webglcontextrestored", onContextRestored)
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    window.addEventListener("scroll", onScroll, { passive: true })
    document.addEventListener("visibilitychange", onVisibilityChange)
    reducedMotionQuery?.addEventListener("change", onMotionChange)

    return () => {
      disposed = true
      drawOnceRef.current = null
      window.clearTimeout(settled)
      window.clearTimeout(scrollTimer)
      stopLoop()
      resize.disconnect()
      canvas.removeEventListener("webglcontextlost", onContextLost)
      canvas.removeEventListener("webglcontextrestored", onContextRestored)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("scroll", onScroll)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      reducedMotionQuery?.removeEventListener("change", onMotionChange)
      renderer.destroy()
      void fonts
    }
  }, [canvasRef, enabled, rootRef])
}
