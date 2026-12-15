// @vitest-environment jsdom

import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import * as React from "react"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

const mockRenderer = {
  setSdf: vi.fn(),
  setSdfData: vi.fn(),
  setBackdrop: vi.fn(),
  draw: vi.fn(),
  clear: vi.fn(),
  destroy: vi.fn(),
}

const createGlassRendererMock = vi.fn(() => mockRenderer)
const captureBackdropMock = vi.fn(async () => null)
const toCanvasMock = vi.fn(async () => {
  const c = document.createElement("canvas")
  c.width = 200
  c.height = 100
  return c
})

vi.mock("./glass/webgl", () => ({
  createGlassRenderer: (...args: unknown[]) => createGlassRendererMock(...(args as [])),
}))

vi.mock("html-to-image", () => ({
  toCanvas: (...args: unknown[]) => toCanvasMock(...(args as [])),
}))

import {
  GLASS_BUTTON_DEFAULTS,
  GlassButton,
} from "./glass-button"
import {
  GLASS_CARD_DEFAULTS,
  GlassCard,
  GlassCardAction,
  GlassCardContent,
  GlassCardDescription,
  GlassCardFooter,
  GlassCardHeader,
  GlassCardTitle,
} from "./glass-card"
import {
  GLASS_NAV_DEFAULTS,
  GlassNav,
  GlassNavActions,
  GlassNavBrand,
  GlassNavLink,
  GlassNavLinks,
} from "./glass-nav"
import * as captureModule from "./glass/capture"
import type { GlassSettings } from "./glass/defaults"
import { Glass } from "./glass/glass"

const DIR = dirname(fileURLToPath(import.meta.url))

function parseShaderRanges(): Record<keyof GlassSettings, [number, number]> {
  const glsl = readFileSync(join(DIR, "glass/glass.glsl"), "utf8")
  const regex = /@range\s+([\d.]+),\s*([\d.]+)[\s\S]*?uniform\s+float\s+u_(\w+);/g
  const ranges: Record<string, [number, number]> = {}
  let match: RegExpExecArray | null
  while ((match = regex.exec(glsl)) !== null) {
    ranges[match[3]] = [Number(match[1]), Number(match[2])]
  }
  return ranges as Record<keyof GlassSettings, [number, number]>
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  createGlassRendererMock.mockReset()
  createGlassRendererMock.mockImplementation(() => mockRenderer)
  mockRenderer.setSdf.mockReset()
  mockRenderer.setSdfData.mockReset()
  mockRenderer.setBackdrop.mockReset()
  mockRenderer.draw.mockReset()
  mockRenderer.clear.mockReset()
  mockRenderer.destroy.mockReset()
  captureBackdropMock.mockReset()
  toCanvasMock.mockClear()
})

describe("glass primitive optical presets", () => {
  it("keeps all preset defaults within the exact @range bounds declared in glass.glsl", () => {
    const ranges = parseShaderRanges()
    const presets: Array<[string, GlassSettings]> = [
      ["GLASS_CARD_DEFAULTS", GLASS_CARD_DEFAULTS],
      ["GLASS_NAV_DEFAULTS", GLASS_NAV_DEFAULTS],
      ["GLASS_BUTTON_DEFAULTS", GLASS_BUTTON_DEFAULTS],
    ]

    expect(Object.keys(ranges).length).toBe(10)

    for (const [name, preset] of presets) {
      for (const key of Object.keys(ranges) as Array<keyof GlassSettings>) {
        const [min, max] = ranges[key]
        expect(
          preset[key],
          `${name}.${key} (${preset[key]}) must be within [${min}, ${max}]`
        ).toBeGreaterThanOrEqual(min)
        expect(
          preset[key],
          `${name}.${key} (${preset[key]}) must be within [${min}, ${max}]`
        ).toBeLessThanOrEqual(max)
      }
    }
  })
})

describe("Glass ref composition and data-slot protection", () => {
  it("forwards React 19 ref + cleanup without clobbering internal rootRef or data-slot='glass'", () => {
    const refNodes: Array<HTMLDivElement | null> = []
    const cleanupSpy = vi.fn()

    const { container, unmount } = render(
      <Glass
        ref={(node) => {
          refNodes.push(node)
          return cleanupSpy
        }}
        {...({ "data-slot": "custom-slot" } as Record<string, string>)}
      >
        <span>Lens content</span>
      </Glass>
    )

    const root = container.querySelector("[data-slot='glass']")
    expect(root).not.toBeNull()
    expect(refNodes[0]).toBe(root)
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)

    unmount()
    expect(cleanupSpy).toHaveBeenCalledTimes(1)
  })
})

describe("GlassCard", () => {
  it("renders all composable slots, supports heading tag override, and falls back when WebGL throws", () => {
    createGlassRendererMock.mockImplementation(() => {
      throw new Error("WebGL unavailable")
    })

    const { container } = render(
      <GlassCard tone="surface" interactive>
        <GlassCardHeader>
          <GlassCardTitle as="h2">Quarterly Summary</GlassCardTitle>
          <GlassCardAction>
            <span>Badge</span>
          </GlassCardAction>
          <GlassCardDescription>Contrast-safe refractive surface.</GlassCardDescription>
        </GlassCardHeader>
        <GlassCardContent>Body text</GlassCardContent>
        <GlassCardFooter>Footer CTA</GlassCardFooter>
      </GlassCard>
    )

    const heading = screen.getByRole("heading", { level: 2, name: "Quarterly Summary" })
    expect(heading.getAttribute("data-slot")).toBe("glass-card-title")
    expect(screen.getByText("Contrast-safe refractive surface.")).toBeTruthy()
    expect(screen.getByText("Body text")).toBeTruthy()
    expect(screen.getByText("Footer CTA")).toBeTruthy()

    const glassRoot = container.querySelector("[data-slot='glass']")
    expect(glassRoot?.getAttribute("data-glass-primitive")).toBe("card")
    expect(glassRoot?.getAttribute("data-glass-fallback")).toBe("true")
    const canvas = glassRoot?.querySelector("canvas")
    expect(canvas?.classList.contains("hidden")).toBe(true)
  })
})

describe("GlassNav", () => {
  it("renders semantic nav landmark, preserves aria-current, supports asChild and as='div', without leaking shader props", () => {
    const { container, rerender } = render(
      <GlassNav aria-label="Site navigation" sticky blur={2.4} ior={1.6}>
        <GlassNavBrand>twelveux</GlassNavBrand>
        <GlassNavLinks>
          <GlassNavLink href="/" active>
            Home
          </GlassNavLink>
          <GlassNavLink asChild>
            <button type="button">Docs</button>
          </GlassNavLink>
        </GlassNavLinks>
        <GlassNavActions>
          <a href="/start">Start</a>
        </GlassNavActions>
      </GlassNav>
    )

    const nav = screen.getByRole("navigation", { name: "Site navigation" })
    expect(nav.getAttribute("blur")).toBeNull()
    expect(nav.getAttribute("ior")).toBeNull()
    expect(container.querySelector("[data-slot='glass-nav-wrapper']")?.className).toContain(
      "sticky"
    )

    const homeLink = screen.getByRole("link", { name: "Home" })
    expect(homeLink.getAttribute("aria-current")).toBe("page")
    expect(homeLink.getAttribute("data-active")).toBe("true")
    expect(screen.getByRole("button", { name: "Docs" })).toBeTruthy()

    rerender(
      <GlassNav as="div">
        <GlassNavBrand>Non-landmark bar</GlassNavBrand>
      </GlassNav>
    )
    expect(screen.queryByRole("navigation")).toBeNull()
    expect(screen.getByText("Non-landmark bar")).toBeTruthy()
  })
})

describe("GlassButton", () => {
  it("defaults native button to type='button', blocks disabled clicks, and handles asChild + aria-disabled safely", () => {
    const onNativeClick = vi.fn()
    const onChildClick = vi.fn()

    const { rerender } = render(
      <GlassButton variant="primary" size="lg" radius="full" fullWidth onClick={onNativeClick}>
        Launch
      </GlassButton>
    )

    const btn = screen.getByRole("button", { name: "Launch" })
    expect(btn.getAttribute("type")).toBe("button")
    fireEvent.click(btn)
    expect(onNativeClick).toHaveBeenCalledTimes(1)

    rerender(
      <GlassButton disabled onClick={onNativeClick}>
        Launch
      </GlassButton>
    )
    const disabledBtn = screen.getByRole("button", { name: "Launch" }) as HTMLButtonElement
    expect(disabledBtn.disabled).toBe(true)
    fireEvent.click(disabledBtn)
    expect(onNativeClick).toHaveBeenCalledTimes(1)

    rerender(
      <GlassButton asChild aria-disabled="true">
        <a href="/docs" onClick={onChildClick}>
          Disabled link
        </a>
      </GlassButton>
    )

    const link = screen.getByText("Disabled link")
    expect(link.tagName).toBe("A")
    expect(link.getAttribute("type")).toBeNull()
    expect(link.getAttribute("aria-disabled")).toBe("true")
    expect(link.getAttribute("tabindex")).toBe("-1")
    fireEvent.click(link)
    expect(onChildClick).not.toHaveBeenCalled()
  })
})

describe("useGlassRuntime resilience & performance invariants", () => {
  it("updates SDF on dynamic radius change via MutationObserver without recreating WebGL context or recapturing on variant toggle", async () => {
    const captureSpy = vi.spyOn(captureModule, "captureBackdrop").mockResolvedValue(null)

    const origGetComputedStyle = window.getComputedStyle
    vi.spyOn(window, "getComputedStyle").mockImplementation((el: Element) => {
      const base = origGetComputedStyle(el)
      const isFull = el.className.includes("rounded-full")
      return new Proxy(base, {
        get(target, prop) {
          if (prop === "borderTopLeftRadius") return isFull ? "999px" : "12px"
          if (prop === "borderTopRightRadius") return isFull ? "999px" : "12px"
          if (prop === "borderBottomRightRadius") return isFull ? "999px" : "12px"
          if (prop === "borderBottomLeftRadius") return isFull ? "999px" : "12px"
          const val = Reflect.get(target, prop)
          return typeof val === "function" ? val.bind(target) : val
        },
      })
    })

    const { rerender } = render(
      <GlassButton variant="default" radius="xl">
        Morph
      </GlassButton>
    )

    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)
    const initialSdfCalls = mockRenderer.setSdf.mock.calls.length
    expect(initialSdfCalls).toBe(1)
    const initialCaptureCalls = captureSpy.mock.calls.length

    // Variant-only toggle: neither context recreation nor new SDF upload nor DOM recapture
    rerender(
      <GlassButton variant="primary" radius="xl">
        Morph
      </GlassButton>
    )
    await act(async () => {
      await Promise.resolve()
    })
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)
    expect(mockRenderer.setSdf.mock.calls.length).toBe(initialSdfCalls)
    expect(captureSpy.mock.calls.length).toBe(initialCaptureCalls)

    // Radius toggle: updates SDF via MutationObserver without recreating WebGL context
    rerender(
      <GlassButton variant="primary" radius="full">
        Morph
      </GlassButton>
    )
    await act(async () => {
      await Promise.resolve()
    })
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)
    expect(mockRenderer.setSdf.mock.calls.length).toBe(initialSdfCalls + 1)
  })

  it("handles webglcontextlost fallback and webglcontextrestored recovery while keeping canvas mounted", () => {
    const { container } = render(
      <GlassButton>Recoverable</GlassButton>
    )

    const root = container.querySelector("[data-slot='glass']")!
    const canvas = root.querySelector("canvas")!
    expect(root.getAttribute("data-glass-fallback")).toBeNull()
    expect(canvas.classList.contains("hidden")).toBe(false)

    act(() => {
      canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }))
    })
    expect(root.getAttribute("data-glass-fallback")).toBe("true")
    expect(root.querySelector("canvas")).toBe(canvas)
    expect(canvas.classList.contains("hidden")).toBe(true)

    act(() => {
      canvas.dispatchEvent(new Event("webglcontextrestored"))
    })
    expect(root.getAttribute("data-glass-fallback")).toBeNull()
    expect(canvas.classList.contains("hidden")).toBe(false)
  })

  it("responds bidirectionally to forced-colors: active media query changes", () => {
    let forced = true
    const listeners = new Set<(e: MediaQueryListEvent) => void>()
    const origMatchMedia = window.matchMedia

    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: (query: string) => {
        const isForced = query.includes("forced-colors")
        return {
          matches: isForced ? forced : false,
          media: query,
          onchange: null,
          addEventListener: (_: string, cb: EventListenerOrEventListenerObject) => {
            if (isForced && typeof cb === "function") {
              listeners.add(cb as (e: MediaQueryListEvent) => void)
            }
          },
          removeEventListener: (_: string, cb: EventListenerOrEventListenerObject) => {
            if (isForced && typeof cb === "function") {
              listeners.delete(cb as (e: MediaQueryListEvent) => void)
            }
          },
          addListener: () => {},
          removeListener: () => {},
          dispatchEvent: () => false,
        } as unknown as MediaQueryList
      },
    })

    try {
      const { container } = render(<GlassCard>High contrast card</GlassCard>)
      const root = container.querySelector("[data-slot='glass']")!
      expect(root.getAttribute("data-glass-fallback")).toBe("true")
      expect(createGlassRendererMock).not.toHaveBeenCalled()

      act(() => {
        forced = false
        for (const cb of listeners) {
          cb({ matches: false } as MediaQueryListEvent)
        }
      })

      expect(createGlassRendererMock).toHaveBeenCalledTimes(1)
      expect(root.getAttribute("data-glass-fallback")).toBeNull()
    } finally {
      Object.defineProperty(window, "matchMedia", {
        writable: true,
        configurable: true,
        value: origMatchMedia,
      })
    }
  })

  it("respects prefers-reduced-motion: ignores pointermove but still redraws on settings change", () => {
    const origMatchMedia = window.matchMedia
    const rafCallbacks: FrameRequestCallback[] = []
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafCallbacks.push(cb)
      return rafCallbacks.length
    })

    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: (query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }),
    })

    try {
      const { rerender } = render(<GlassCard blur={2.2}>Reduced motion</GlassCard>)
      act(() => {
        while (rafCallbacks.length) rafCallbacks.shift()?.(16)
      })
      const drawsAfterMount = mockRenderer.draw.mock.calls.length
      expect(drawsAfterMount).toBeGreaterThanOrEqual(1)

      act(() => {
        window.dispatchEvent(new Event("pointermove"))
        while (rafCallbacks.length) rafCallbacks.shift()?.(32)
      })
      expect(mockRenderer.draw.mock.calls.length).toBe(drawsAfterMount)

      rerender(<GlassCard blur={3.0}>Reduced motion</GlassCard>)
      act(() => {
        while (rafCallbacks.length) rafCallbacks.shift()?.(48)
      })
      expect(mockRenderer.draw.mock.calls.length).toBe(drawsAfterMount + 1)
    } finally {
      Object.defineProperty(window, "matchMedia", {
        writable: true,
        configurable: true,
        value: origMatchMedia,
      })
    }
  })

  it("never falls through to html-to-image under data-glass-over-scene before image loads, and draws on load", () => {
    const captureSpy = vi.spyOn(captureModule, "captureBackdrop")
    const cropSpy = vi.spyOn(captureModule, "cropBackdropFromScene").mockReturnValue(null)
    const rafCallbacks: FrameRequestCallback[] = []
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafCallbacks.push(cb)
      return rafCallbacks.length
    })

    const { container } = render(
      <div data-glass-over-scene>
        <img data-glass-scene src="/scene.jpg" alt="" />
        <GlassButton>Scene CTA</GlassButton>
      </div>
    )

    expect(captureSpy).not.toHaveBeenCalled()

    const img = container.querySelector("img[data-glass-scene]")!
    const fakeShot = document.createElement("canvas")
    cropSpy.mockReturnValue(fakeShot)

    act(() => {
      img.dispatchEvent(new Event("load"))
      while (rafCallbacks.length) {
        rafCallbacks.shift()?.(16)
      }
    })

    expect(captureSpy).not.toHaveBeenCalled()
    expect(mockRenderer.setBackdrop).toHaveBeenCalledWith(fakeShot)
    expect(mockRenderer.draw).toHaveBeenCalled()
  })

  it("re-crops sticky GlassNav backdrop on scroll even when root.getBoundingClientRect() stays pinned", () => {
    const fakeShot = document.createElement("canvas")
    const cropSpy = vi.spyOn(captureModule, "cropBackdropFromScene").mockReturnValue(fakeShot)
    const rafCallbacks: FrameRequestCallback[] = []
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafCallbacks.push(cb)
      return rafCallbacks.length
    })

    render(
      <div data-glass-over-scene>
        <img data-glass-scene src="/scene.jpg" alt="" />
        <GlassNav sticky aria-label="Pinned nav">
          <GlassNavBrand>twelveux</GlassNavBrand>
        </GlassNav>
      </div>
    )

    act(() => {
      while (rafCallbacks.length) rafCallbacks.shift()?.(16)
    })
    const cropsAfterMount = cropSpy.mock.calls.length
    const backdropUploadsAfterMount = mockRenderer.setBackdrop.mock.calls.length
    expect(cropsAfterMount).toBeGreaterThanOrEqual(1)

    // Scroll event while root rect stays identical (pinned sticky bar) must invalidate cache and re-crop
    act(() => {
      window.dispatchEvent(new Event("scroll"))
      while (rafCallbacks.length) rafCallbacks.shift()?.(32)
    })
    expect(cropSpy.mock.calls.length).toBeGreaterThan(cropsAfterMount)
    expect(mockRenderer.setBackdrop.mock.calls.length).toBeGreaterThan(backdropUploadsAfterMount)
  })

  it("walks captureBackdrop parent past enclosing [data-slot='glass'] when data-glass-capture is absent", async () => {
    const outer = document.createElement("section")
    const card = document.createElement("div")
    card.setAttribute("data-slot", "glass")
    const innerBtn = document.createElement("div")
    innerBtn.setAttribute("data-slot", "glass")
    card.appendChild(innerBtn)
    outer.appendChild(card)
    document.body.appendChild(outer)

    vi.spyOn(outer, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 300,
      right: 400,
      bottom: 300,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    })
    vi.spyOn(innerBtn, "getBoundingClientRect").mockReturnValue({
      left: 20,
      top: 20,
      width: 100,
      height: 40,
      right: 120,
      bottom: 60,
      x: 20,
      y: 20,
      toJSON: () => ({}),
    })

    await captureModule.captureBackdrop(innerBtn)
    expect(toCanvasMock).toHaveBeenCalled()
    expect((toCanvasMock.mock.calls[0] as unknown[])[0]).toBe(outer)

    outer.remove()
  })
})
