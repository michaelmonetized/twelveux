"use client"

import * as React from "react"

import { captureBackdrop, cropBackdropFromScene, findSceneImage } from "./capture"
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
      { rootMargin: "100px 0px" }
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [rootRef])

  return active
}

function useForcedColors() {
  const [forcedColors, setForcedColors] = React.useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false
    }
    return window.matchMedia("(forced-colors: active)").matches
  })

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return
    const query = window.matchMedia("(forced-colors: active)")
    setForcedColors(query.matches)
    const onChange = (event: MediaQueryListEvent) => setForcedColors(event.matches)
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  }, [])

  return forcedColors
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
  const scheduleDrawRef = React.useRef<(() => void) | null>(null)
  const enabled = options?.enabled ?? true
  const forcedColors = useForcedColors()

  React.useEffect(() => {
    scheduleDrawRef.current?.()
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
    if (forcedColors) {
      onFallbackRef.current?.(true)
      return
    }
    if (!rootRef.current || !canvasRef.current) return
    const root: HTMLElement = rootRef.current
    const canvas: HTMLCanvasElement = canvasRef.current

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
    let resizeTimer = 0
    let windowResizeTimer = 0
    let capturing = false
    let disposed = false
    let contextLost = false
    let hasBackdrop = false
    let lastSdfKey = ""
    let lastBackdropKey = ""
    let pendingSceneImg: HTMLImageElement | null = null
    let pendingSceneLoad: (() => void) | null = null

    function clearSceneLoadListener() {
      if (pendingSceneImg && pendingSceneLoad) {
        pendingSceneImg.removeEventListener("load", pendingSceneLoad)
      }
      pendingSceneImg = null
      pendingSceneLoad = null
    }

    function applySdf(force = false): boolean {
      if (disposed || contextLost) return false
      const width = canvas.width
      const height = canvas.height
      if (writeSdfRef.current) {
        const fontStatus = document.fonts?.status ?? "loaded"
        const key = `text:${width}x${height}:${fontStatus}:${root.textContent ?? ""}`
        if (!force && key === lastSdfKey) return false
        lastSdfKey = key
        const data = new Float32Array(width * height * 4)
        writeSdfRef.current(data, width, height, root)
        renderer.setSdfData(width, height, data)
        return true
      }
      const radii = readRadii(root, width, height)
      const key = `shape:${width}x${height}:${Math.round(radii.tl)},${Math.round(radii.tr)},${Math.round(radii.br)},${Math.round(radii.bl)}`
      if (!force && key === lastSdfKey) return false
      lastSdfKey = key
      renderer.setSdf(width, height, radii)
      return true
    }

    function sizeCanvas(force = false): boolean {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.max(1, root.clientWidth)
      const height = Math.max(1, root.clientHeight)
      const nextW = Math.max(1, Math.round(width * dpr))
      const nextH = Math.max(1, Math.round(height * dpr))
      if (!force && canvas.width === nextW && canvas.height === nextH) {
        return false
      }
      canvas.width = nextW
      canvas.height = nextH
      mouse.x = canvas.width * 0.5
      mouse.y = canvas.height * 0.72
      lastBackdropKey = ""
      applySdf(force)
      return true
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
        hasBackdrop = true
        onFallbackRef.current?.(false)
        lastBackdropKey = key
        return true
      } catch {
        return false
      }
    }

    function drawFrame() {
      raf = 0
      if (disposed || contextLost || document.hidden) return
      applySceneBackdrop()
      if (!hasBackdrop) return
      renderer.draw(settingsRef.current, mouse)
    }

    function scheduleDraw() {
      if (disposed || contextLost || document.hidden || raf) return
      raf = window.requestAnimationFrame(drawFrame)
    }

    function stopScheduledDraw() {
      if (raf) {
        window.cancelAnimationFrame(raf)
        raf = 0
      }
    }

    function waitForSceneImage() {
      const img = findSceneImage(root)
      if (!img) return
      if (img.complete && img.naturalWidth > 0) {
        if (applySceneBackdrop(true)) scheduleDraw()
        return
      }
      if (pendingSceneImg === img) return
      clearSceneLoadListener()
      const onLoad = () => {
        clearSceneLoadListener()
        if (disposed || contextLost) return
        if (applySceneBackdrop(true)) scheduleDraw()
      }
      pendingSceneImg = img
      pendingSceneLoad = onLoad
      img.addEventListener("load", onLoad, { once: true })
    }

    scheduleDrawRef.current = scheduleDraw

    async function recapture() {
      if (disposed || capturing || contextLost) return
      if (root.closest("[data-glass-over-scene]")) {
        if (applySceneBackdrop(true)) {
          scheduleDraw()
        } else {
          waitForSceneImage()
        }
        return
      }
      capturing = true
      try {
        const shot = await captureBackdrop(root)
        if (disposed || contextLost) return
        if (shot) {
          try {
            renderer.setBackdrop(shot)
            hasBackdrop = true
            onFallbackRef.current?.(false)
            scheduleDraw()
          } catch {
            if (!hasBackdrop) onFallbackRef.current?.(true)
          }
        } else if (!hasBackdrop) {
          onFallbackRef.current?.(true)
        }
      } catch {
        if (!disposed && !contextLost && !hasBackdrop) {
          onFallbackRef.current?.(true)
        }
      } finally {
        capturing = false
      }
    }

    function onScroll(event: Event) {
      if (disposed || contextLost) return
      if (event.target instanceof Node && root.contains(event.target)) return
      if (root.closest("[data-glass-over-scene]")) {
        lastBackdropKey = ""
        scheduleDraw()
        return
      }
      window.clearTimeout(scrollTimer)
      scrollTimer = window.setTimeout(() => {
        void recapture()
      }, 150)
    }

    function onWindowResize() {
      if (disposed || contextLost) return
      if (root.closest("[data-glass-over-scene]")) {
        lastBackdropKey = ""
        if (applySceneBackdrop(true)) scheduleDraw()
        else waitForSceneImage()
        return
      }
      window.clearTimeout(windowResizeTimer)
      windowResizeTimer = window.setTimeout(() => {
        void recapture()
      }, 150)
    }

    function onPointerMove(event: PointerEvent) {
      if (reducedMotion || disposed || contextLost) return
      const rect = canvas.getBoundingClientRect()
      if (rect.width < 1 || rect.height < 1) return
      mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width
      mouse.y = ((rect.bottom - event.clientY) / rect.height) * canvas.height
      scheduleDraw()
    }

    function onVisibilityChange() {
      if (document.hidden) {
        stopScheduledDraw()
      } else {
        scheduleDraw()
      }
    }

    function onMotionChange(event: MediaQueryListEvent) {
      reducedMotion = event.matches
      scheduleDraw()
    }

    function onContextLost(event: Event) {
      event.preventDefault()
      contextLost = true
      stopScheduledDraw()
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
      hasBackdrop = false
      lastSdfKey = ""
      lastBackdropKey = ""
      onFallbackRef.current?.(false)
      sizeCanvas(true)
      void recapture()
      scheduleDraw()
    }

    sizeCanvas(true)
    void recapture()
    scheduleDraw()

    const settled = window.setTimeout(() => {
      if (disposed || contextLost) return
      if (applySdf()) scheduleDraw()
      if (root.closest("[data-glass-over-scene]")) {
        if (applySceneBackdrop()) scheduleDraw()
      } else {
        void recapture()
      }
    }, 600)

    const fonts = document.fonts?.ready.then(() => {
      if (disposed || contextLost) return
      if (writeSdfRef.current) {
        if (applySdf(true)) scheduleDraw()
        void recapture()
      }
    })

    const resize =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (disposed || contextLost) return
            if (!sizeCanvas()) return
            if (root.closest("[data-glass-over-scene]")) {
              if (applySceneBackdrop(true)) scheduleDraw()
              else waitForSceneImage()
              return
            }
            scheduleDraw()
            window.clearTimeout(resizeTimer)
            resizeTimer = window.setTimeout(() => {
              void recapture()
            }, 150)
          })
        : null
    resize?.observe(root)

    const mutations =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            if (disposed || contextLost) return
            if (applySdf()) scheduleDraw()
          })
        : null
    mutations?.observe(root, { attributes: true, attributeFilter: ["class", "style"] })

    canvas.addEventListener("webglcontextlost", onContextLost)
    canvas.addEventListener("webglcontextrestored", onContextRestored)
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    window.addEventListener("scroll", onScroll, { passive: true, capture: true })
    window.addEventListener("resize", onWindowResize, { passive: true })
    document.addEventListener("visibilitychange", onVisibilityChange)
    reducedMotionQuery?.addEventListener("change", onMotionChange)

    return () => {
      disposed = true
      scheduleDrawRef.current = null
      clearSceneLoadListener()
      window.clearTimeout(settled)
      window.clearTimeout(scrollTimer)
      window.clearTimeout(resizeTimer)
      window.clearTimeout(windowResizeTimer)
      stopScheduledDraw()
      resize?.disconnect()
      mutations?.disconnect()
      canvas.removeEventListener("webglcontextlost", onContextLost)
      canvas.removeEventListener("webglcontextrestored", onContextRestored)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("scroll", onScroll, true)
      window.removeEventListener("resize", onWindowResize)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      reducedMotionQuery?.removeEventListener("change", onMotionChange)
      renderer.destroy()
      void fonts
    }
  }, [canvasRef, enabled, forcedColors, rootRef])
}
