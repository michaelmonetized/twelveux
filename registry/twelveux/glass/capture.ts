const MAX_BODY_CAPTURE_AREA = 8_000_000

function rectHasArea(rect: DOMRect) {
  return rect.width >= 1 && rect.height >= 1
}

function rectsIntersect(a: DOMRect, b: DOMRect) {
  return (
    rectHasArea(a) &&
    rectHasArea(b) &&
    a.left < b.right &&
    a.right > b.left &&
    a.top < b.bottom &&
    a.bottom > b.top
  )
}

function rectContains(outer: DOMRect, inner: DOMRect) {
  return (
    rectHasArea(outer) &&
    rectHasArea(inner) &&
    outer.left <= inner.left &&
    outer.top <= inner.top &&
    outer.right >= inner.right &&
    outer.bottom >= inner.bottom
  )
}

function isSceneLoaded(img: HTMLImageElement) {
  return img.complete && img.naturalWidth >= 1
}

export function findSceneHost(el: HTMLElement): HTMLElement | null {
  const host = el.closest<HTMLElement>("[data-glass-over-scene]")
  if (!host || host.getAttribute("data-glass-over-scene") === "false") {
    return null
  }
  return host
}

export function findSceneImage(
  el: HTMLElement,
  options?: { requireLoaded?: boolean }
): HTMLImageElement | null {
  const host = findSceneHost(el)
  if (!host) return null

  const requireLoaded = options?.requireLoaded ?? false
  const local = host.querySelector<HTMLImageElement>("img[data-glass-scene]")
  if (local) {
    if (requireLoaded && !isSceneLoaded(local)) return null
    return local
  }

  const scenes = document.querySelectorAll<HTMLImageElement>("img[data-glass-scene]")
  if (scenes.length === 0) return null

  const elRect = el.getBoundingClientRect()
  const elHasArea = rectHasArea(elRect)
  const targetRect = elHasArea
    ? elRect
    : typeof window !== "undefined"
      ? ({
          left: 0,
          top: 0,
          right: window.innerWidth,
          bottom: window.innerHeight,
          width: window.innerWidth,
          height: window.innerHeight,
        } as DOMRect)
      : elRect

  let firstIntersectingUnloaded: HTMLImageElement | null = null
  let fallbackLoaded: HTMLImageElement | null = null
  let fallbackWithArea: HTMLImageElement | null = null
  let fallbackZeroArea: HTMLImageElement | null = null

  // Reverse DOM order so later foreground scenes take precedence over earlier fixed z-0 backgrounds.
  for (let i = scenes.length - 1; i >= 0; i--) {
    const img = scenes[i]
    if (!img) continue
    const loaded = isSceneLoaded(img)
    const sceneRect = img.getBoundingClientRect()
    const hasArea = rectHasArea(sceneRect)

    if (hasArea) {
      if (!fallbackWithArea) fallbackWithArea = img
      if (loaded && !fallbackLoaded) fallbackLoaded = img
    } else if (!fallbackZeroArea) {
      fallbackZeroArea = img
    }

    if (!rectsIntersect(sceneRect, targetRect)) continue

    if (loaded) return img
    if (!firstIntersectingUnloaded) {
      firstIntersectingUnloaded = img
    }
  }

  // If an intersecting scene is still loading, don't fall back to an off-screen image:
  // requireLoaded returns null so waitForSceneImage() can attach a load listener to it.
  if (firstIntersectingUnloaded) {
    return requireLoaded ? null : firstIntersectingUnloaded
  }

  // When the glass element has real layout bounds and no scene overlaps it, avoid cropping
  // an unrelated off-screen scene image.
  if (elHasArea) return null

  if (requireLoaded) return fallbackLoaded
  return fallbackLoaded ?? fallbackWithArea ?? fallbackZeroArea
}

export function cropBackdropFromScene(
  el: HTMLElement,
  outWidth: number,
  outHeight: number,
  scratchCanvas?: HTMLCanvasElement
) {
  const scene = findSceneImage(el, { requireLoaded: true })
  if (!scene) return null

  const elRect = el.getBoundingClientRect()
  if (!rectHasArea(elRect)) return null

  const sceneRect = scene.getBoundingClientRect()
  if (!rectHasArea(sceneRect)) return null

  const scale = Math.max(
    sceneRect.width / scene.naturalWidth,
    sceneRect.height / scene.naturalHeight
  )
  if (!Number.isFinite(scale) || scale <= 0) return null

  const drawnW = scene.naturalWidth * scale
  const drawnH = scene.naturalHeight * scale
  const originX = sceneRect.left + (sceneRect.width - drawnW) / 2
  const originY = sceneRect.top + (sceneRect.height - drawnH) / 2

  const crop = scratchCanvas ?? document.createElement("canvas")
  const targetWidth = Math.max(1, outWidth)
  const targetHeight = Math.max(1, outHeight)
  if (crop.width !== targetWidth) crop.width = targetWidth
  if (crop.height !== targetHeight) crop.height = targetHeight
  const ctx = crop.getContext("2d")
  if (!ctx) return null

  try {
    ctx.clearRect(0, 0, crop.width, crop.height)
    ctx.drawImage(
      scene,
      (elRect.left - originX) / scale,
      (elRect.top - originY) / scale,
      elRect.width / scale,
      elRect.height / scale,
      0,
      0,
      crop.width,
      crop.height
    )
    return crop
  } catch {
    return null
  }
}

function findContainingCaptureHost(elRect: DOMRect): HTMLElement | null {
  const hosts = document.querySelectorAll<HTMLElement>("[data-glass-capture]")
  for (let i = hosts.length - 1; i >= 0; i--) {
    const host = hosts[i]
    if (!host || host.closest("[data-glass-ignore]")) continue
    if (rectContains(host.getBoundingClientRect(), elRect)) {
      return host
    }
  }
  return null
}

export async function captureBackdrop(el: HTMLElement) {
  if (typeof window === "undefined") return null

  const rect = el.getBoundingClientRect()
  if (!rectHasArea(rect)) return null

  let parent = el.closest<HTMLElement>("[data-glass-capture]") ?? el.parentElement
  let walkedPastIgnore = false

  while (
    parent &&
    !parent.hasAttribute("data-glass-capture") &&
    (parent.closest("[data-slot='glass']") || parent.closest("[data-glass-ignore]"))
  ) {
    if (parent.closest("[data-glass-ignore]")) {
      walkedPastIgnore = true
    }
    const next = parent.parentElement
    if (!next || next === document.documentElement) {
      parent = document.body
      break
    }
    parent = next
  }

  if (walkedPastIgnore && parent === document.body) {
    parent = findContainingCaptureHost(rect) ?? document.body
  }

  if (!parent) return null

  const parentRect = parent.getBoundingClientRect()
  if (
    parent === document.body &&
    parentRect.width * parentRect.height > MAX_BODY_CAPTURE_AREA
  ) {
    return null
  }

  const { toCanvas } = await import("html-to-image")
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const captureDpr = parent === document.body ? 1 : dpr

  const full = await toCanvas(parent, {
    pixelRatio: captureDpr,
    cacheBust: false,
    filter: (node) => {
      if (!(node instanceof Element)) return true
      return (
        node === parent ||
        (!node.closest("[data-slot='glass']") && !node.closest("[data-glass-ignore]"))
      )
    },
  })

  const width = Math.max(1, Math.round(rect.width * captureDpr))
  const height = Math.max(1, Math.round(rect.height * captureDpr))
  const crop = document.createElement("canvas")
  crop.width = width
  crop.height = height
  const ctx = crop.getContext("2d")
  if (!ctx) return null

  try {
    ctx.drawImage(
      full,
      Math.round((rect.left - parentRect.left) * captureDpr),
      Math.round((rect.top - parentRect.top) * captureDpr),
      width,
      height,
      0,
      0,
      width,
      height
    )
    return crop
  } catch {
    return null
  }
}
