// @vitest-environment happy-dom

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
const toCanvasMock = vi.fn(
  async (
    _el: HTMLElement,
    _options?: { pixelRatio?: number; filter?: (node: Node) => boolean }
  ) => {
    const c = document.createElement("canvas")
    c.width = 200
    c.height = 100
    return c
  }
)

vi.mock("./glass/webgl", () => ({
  createGlassRenderer: (...args: unknown[]) => createGlassRendererMock(...(args as [])),
}))

vi.mock("html-to-image", () => ({
  toCanvas: (...args: unknown[]) =>
    toCanvasMock(...(args as [HTMLElement, { pixelRatio?: number; filter?: (node: Node) => boolean }?])),
}))

import { GlassCommandPalette } from "./blocks/glass-command-palette"
import { GlassFormDrawer } from "./blocks/glass-form-drawer"
import { GlassSettingsShell } from "./blocks/glass-settings-shell"
import { GLASS_BADGE_DEFAULTS, GlassBadge } from "./glass-badge"
import { GLASS_BUTTON_DEFAULTS, GlassButton } from "./glass-button"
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
  GLASS_DIALOG_DEFAULTS,
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogHeader,
  GlassDialogTitle,
  GlassDialogTrigger,
} from "./glass-dialog"
import {
  GLASS_INPUT_DEFAULTS,
  GlassInput,
  GlassLabel,
  GlassTextarea,
} from "./glass-input"
import {
  GLASS_NAV_DEFAULTS,
  GlassNav,
  GlassNavActions,
  GlassNavBrand,
  GlassNavLink,
  GlassNavLinks,
} from "./glass-nav"
import {
  GLASS_POPOVER_DEFAULTS,
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverTrigger,
} from "./glass-popover"
import {
  GLASS_SELECT_DEFAULTS,
  GlassSelect,
  GlassSelectContent,
  GlassSelectGroup,
  GlassSelectItem,
  GlassSelectLabel,
  GlassSelectTrigger,
  GlassSelectValue,
} from "./glass-select"
import {
  GLASS_SHEET_DEFAULTS,
  GlassSheet,
  GlassSheetClose,
  GlassSheetContent,
  GlassSheetDescription,
  GlassSheetFooter,
  GlassSheetHeader,
  GlassSheetTitle,
  GlassSheetTrigger,
} from "./glass-sheet"
import { GLASS_SWITCH_DEFAULTS, GlassSwitch } from "./glass-switch"
import {
  GLASS_TABS_DEFAULTS,
  GlassTabs,
  GlassTabsContent,
  GlassTabsList,
  GlassTabsTrigger,
} from "./glass-tabs"
import {
  GLASS_TOOLTIP_DEFAULTS,
  GlassTooltip,
  GlassTooltipContent,
  GlassTooltipProvider,
  GlassTooltipTrigger,
} from "./glass-tooltip"
import * as captureModule from "./glass/capture"
import { glassUniforms, mergeGlassSettings, type GlassSettings } from "./glass/defaults"
import { Glass } from "./glass/glass"
import { GlassStage } from "./glass/glass-stage"

const DIR = dirname(fileURLToPath(import.meta.url))

function makeRect(left: number, top: number, width: number, height: number): DOMRect {
  return {
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
  }
}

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
  it("keeps all 12 preset defaults within the exact @range bounds declared in glass.glsl", () => {
    const ranges = parseShaderRanges()
    const presets: Array<[string, GlassSettings]> = [
      ["GLASS_CARD_DEFAULTS", GLASS_CARD_DEFAULTS],
      ["GLASS_NAV_DEFAULTS", GLASS_NAV_DEFAULTS],
      ["GLASS_BUTTON_DEFAULTS", GLASS_BUTTON_DEFAULTS],
      ["GLASS_DIALOG_DEFAULTS", GLASS_DIALOG_DEFAULTS],
      ["GLASS_TABS_DEFAULTS", GLASS_TABS_DEFAULTS],
      ["GLASS_BADGE_DEFAULTS", GLASS_BADGE_DEFAULTS],
      ["GLASS_INPUT_DEFAULTS", GLASS_INPUT_DEFAULTS],
      ["GLASS_SWITCH_DEFAULTS", GLASS_SWITCH_DEFAULTS],
      ["GLASS_SHEET_DEFAULTS", GLASS_SHEET_DEFAULTS],
      ["GLASS_POPOVER_DEFAULTS", GLASS_POPOVER_DEFAULTS],
      ["GLASS_SELECT_DEFAULTS", GLASS_SELECT_DEFAULTS],
      ["GLASS_TOOLTIP_DEFAULTS", GLASS_TOOLTIP_DEFAULTS],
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

    expect(mergeGlassSettings(GLASS_BADGE_DEFAULTS, { blur: 2.5, ior: 1.5 })).toEqual({
      ...GLASS_BADGE_DEFAULTS,
      blur: 2.5,
      ior: 1.5,
    })

    // Omitted/undefined overrides must never produce undefined or NaN WebGL uniforms
    const uniforms = glassUniforms({ ior: undefined, blur: undefined, edgeWidth: 42 })
    expect(uniforms.u_edgeWidth).toBe(42)
    for (const [k, v] of Object.entries(uniforms)) {
      expect(Number.isFinite(v), `${k} should be finite`).toBe(true)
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

describe("GlassDialog", () => {
  it("mounts 0 WebGL contexts while closed, opens with ARIA semantics, closes via Escape/button, and destroys WebGL on close", async () => {
    render(
      <GlassDialog>
        <GlassDialogTrigger asChild>
          <button type="button">Open modal</button>
        </GlassDialogTrigger>
        <GlassDialogContent tone="dark" backdrop="scene">
          <GlassDialogHeader>
            <GlassDialogTitle>Liquid Modal</GlassDialogTitle>
            <GlassDialogDescription>Refractive modal dialog.</GlassDialogDescription>
          </GlassDialogHeader>
          <GlassDialogFooter>
            <GlassDialogClose asChild>
              <button type="button">Cancel</button>
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    )

    expect(screen.queryByRole("dialog")).toBeNull()
    expect(createGlassRendererMock).not.toHaveBeenCalled()

    const trigger = screen.getByRole("button", { name: "Open modal" })
    trigger.focus()
    fireEvent.click(trigger)

    const dialog = screen.getByRole("dialog", { name: "Liquid Modal" })
    expect(dialog.getAttribute("aria-describedby")).toBeTruthy()
    expect(dialog.getAttribute("data-glass-ignore")).toBe("")
    expect(dialog.getAttribute("data-glass-over-scene")).toBe("")
    expect(document.querySelector("[data-slot='glass-dialog-overlay']")?.getAttribute("data-glass-ignore")).toBe("")
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)

    // Close via Escape and verify WebGL cleanup + focus restoration
    fireEvent.keyDown(dialog, { key: "Escape" })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(mockRenderer.destroy).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(trigger)

    // Re-open and close via close button
    fireEvent.click(trigger)
    expect(screen.getByRole("dialog", { name: "Liquid Modal" })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }))
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(mockRenderer.destroy).toHaveBeenCalledTimes(2)
  })

  it("supports controlled open state, custom portal container, backdrop='auto' scene detection, and WebGL fallback", async () => {
    createGlassRendererMock.mockImplementation(() => {
      throw new Error("WebGL unavailable")
    })

    const portalHost = document.createElement("div")
    document.body.appendChild(portalHost)

    const sceneImg = document.createElement("img")
    sceneImg.setAttribute("data-glass-scene", "")
    vi.spyOn(sceneImg, "getBoundingClientRect").mockReturnValue(makeRect(0, 0, 1200, 800))
    document.body.appendChild(sceneImg)

    const onOpenChange = vi.fn()
    const { rerender } = render(
      <GlassDialog open onOpenChange={onOpenChange}>
        <GlassDialogContent container={portalHost} tone="light" backdrop="auto">
          <GlassDialogHeader>
            <GlassDialogTitle>Controlled Modal</GlassDialogTitle>
            <GlassDialogDescription>Custom portal mount.</GlassDialogDescription>
          </GlassDialogHeader>
        </GlassDialogContent>
      </GlassDialog>
    )

    const dialog = portalHost.querySelector("[role='dialog']")
    expect(dialog).not.toBeNull()
    expect(dialog?.getAttribute("data-glass-over-scene")).toBe("")
    const glassRoot = portalHost.querySelector("[data-glass-primitive='dialog']")
    expect(glassRoot?.getAttribute("data-glass-fallback")).toBe("true")

    // Flush Radix DismissableLayer mount timer, then verify overlay click triggers onOpenChange(false)
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    const overlay = portalHost.querySelector("[data-slot='glass-dialog-overlay']")!
    fireEvent.pointerDown(overlay, { button: 0 })
    fireEvent.click(overlay)
    await act(async () => {
      await Promise.resolve()
    })
    expect(onOpenChange).toHaveBeenCalledWith(false)

    // Explicit backdrop="capture" removes data-glass-over-scene
    rerender(
      <GlassDialog open onOpenChange={onOpenChange}>
        <GlassDialogContent container={portalHost} tone="surface" backdrop="capture">
          <GlassDialogHeader>
            <GlassDialogTitle>Controlled Modal</GlassDialogTitle>
            <GlassDialogDescription>DOM capture mode.</GlassDialogDescription>
          </GlassDialogHeader>
        </GlassDialogContent>
      </GlassDialog>
    )
    expect(portalHost.querySelector("[role='dialog']")?.getAttribute("data-glass-over-scene")).toBeNull()

    sceneImg.remove()
    portalHost.remove()
  })

  it("re-evaluates backdrop='auto' freshly on every open rather than caching while closed", () => {
    const portalHost = document.createElement("div")
    document.body.appendChild(portalHost)

    const { rerender } = render(
      <GlassDialog open={false}>
        <GlassDialogContent container={portalHost} backdrop="auto">
          <GlassDialogHeader>
            <GlassDialogTitle>Dynamic Scene Modal</GlassDialogTitle>
            <GlassDialogDescription>Checks scene on open.</GlassDialogDescription>
          </GlassDialogHeader>
        </GlassDialogContent>
      </GlassDialog>
    )

    // Mount a visible scene image AFTER the closed dialog already mounted
    const sceneImg = document.createElement("img")
    sceneImg.setAttribute("data-glass-scene", "")
    vi.spyOn(sceneImg, "getBoundingClientRect").mockReturnValue(makeRect(0, 0, 1200, 800))
    document.body.appendChild(sceneImg)

    rerender(
      <GlassDialog open>
        <GlassDialogContent container={portalHost} backdrop="auto">
          <GlassDialogHeader>
            <GlassDialogTitle>Dynamic Scene Modal</GlassDialogTitle>
            <GlassDialogDescription>Checks scene on open.</GlassDialogDescription>
          </GlassDialogHeader>
        </GlassDialogContent>
      </GlassDialog>
    )
    expect(portalHost.querySelector("[role='dialog']")?.getAttribute("data-glass-over-scene")).toBe("")

    // Close, scroll scene image offscreen, and re-open -> autoScene switches off
    rerender(
      <GlassDialog open={false}>
        <GlassDialogContent container={portalHost} backdrop="auto">
          <GlassDialogHeader>
            <GlassDialogTitle>Dynamic Scene Modal</GlassDialogTitle>
            <GlassDialogDescription>Checks scene on open.</GlassDialogDescription>
          </GlassDialogHeader>
        </GlassDialogContent>
      </GlassDialog>
    )
    vi.spyOn(sceneImg, "getBoundingClientRect").mockReturnValue(makeRect(0, -1200, 1200, 800))
    rerender(
      <GlassDialog open>
        <GlassDialogContent container={portalHost} backdrop="auto">
          <GlassDialogHeader>
            <GlassDialogTitle>Dynamic Scene Modal</GlassDialogTitle>
            <GlassDialogDescription>Checks scene on open.</GlassDialogDescription>
          </GlassDialogHeader>
        </GlassDialogContent>
      </GlassDialog>
    )
    expect(portalHost.querySelector("[role='dialog']")?.getAttribute("data-glass-over-scene")).toBeNull()

    sceneImg.remove()
    portalHost.remove()
  })
})

describe("GlassTabs", () => {
  it("supports ARIA linkage, roving keyboard navigation (Arrow/Home/End/disabled), and 1 shared WebGL context for plain panels", async () => {
    const onValueChange = vi.fn()
    render(
      <GlassTabs defaultValue="optics" onValueChange={onValueChange} tone="dark">
        <GlassTabsList aria-label="Surface controls">
          <GlassTabsTrigger value="optics">Optics</GlassTabsTrigger>
          <GlassTabsTrigger value="disabled" disabled>
            Disabled
          </GlassTabsTrigger>
          <GlassTabsTrigger value="tokens">Tokens</GlassTabsTrigger>
          <GlassTabsTrigger value="motion">Motion</GlassTabsTrigger>
        </GlassTabsList>
        <GlassTabsContent value="optics">Optics body</GlassTabsContent>
        <GlassTabsContent value="disabled">Disabled body</GlassTabsContent>
        <GlassTabsContent value="tokens">Tokens body</GlassTabsContent>
        <GlassTabsContent value="motion">Motion body</GlassTabsContent>
      </GlassTabs>
    )

    // Plain content default: strictly 1 WebGL context (GlassTabsList only)
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)

    const opticsTab = screen.getByRole("tab", { name: "Optics" })
    const tokensTab = screen.getByRole("tab", { name: "Tokens" })
    const motionTab = screen.getByRole("tab", { name: "Motion" })
    const panel = screen.getByRole("tabpanel")

    expect(opticsTab.getAttribute("aria-selected")).toBe("true")
    expect(opticsTab.getAttribute("aria-controls")).toBe(panel.id)
    expect(panel.getAttribute("aria-labelledby")).toBe(opticsTab.id)
    expect(panel.textContent).toBe("Optics body")

    // ArrowRight skips disabled tab and activates Tokens (Radix RovingFocusGroup uses setTimeout(0))
    opticsTab.focus()
    fireEvent.keyDown(opticsTab, { key: "ArrowRight" })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(tokensTab.getAttribute("aria-selected")).toBe("true")
    expect(screen.getByText("Tokens body")).toBeTruthy()
    expect(onValueChange).toHaveBeenCalledWith("tokens")

    // End jumps to last tab; Home returns to first
    fireEvent.keyDown(tokensTab, { key: "End" })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(motionTab.getAttribute("aria-selected")).toBe("true")
    fireEvent.keyDown(motionTab, { key: "Home" })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(opticsTab.getAttribute("aria-selected")).toBe("true")
  })

  it("supports vertical orientation, optional glass content panels (mounting only active panel & destroying on switch), and fallback", () => {
    const { container, rerender } = render(
      <GlassTabs value="a" orientation="vertical" tone="surface">
        <GlassTabsList aria-label="Vertical tabs">
          <GlassTabsTrigger value="a">Alpha</GlassTabsTrigger>
          <GlassTabsTrigger value="b">Beta</GlassTabsTrigger>
        </GlassTabsList>
        <GlassTabsContent value="a" glass>
          Panel A
        </GlassTabsContent>
        <GlassTabsContent value="b" glass={{ blur: 2.0 }}>
          Panel B
        </GlassTabsContent>
      </GlassTabs>
    )

    const listGlass = container.querySelector("[data-glass-primitive='tabs-list']")
    expect(listGlass?.getAttribute("data-orientation")).toBe("vertical")
    expect(listGlass?.className).toContain("rounded-2xl")
    // 1 for GlassTabsList + 1 for active Panel A only
    expect(createGlassRendererMock).toHaveBeenCalledTimes(2)

    rerender(
      <GlassTabs value="b" orientation="vertical" tone="surface">
        <GlassTabsList aria-label="Vertical tabs">
          <GlassTabsTrigger value="a">Alpha</GlassTabsTrigger>
          <GlassTabsTrigger value="b">Beta</GlassTabsTrigger>
        </GlassTabsList>
        <GlassTabsContent value="a" glass>
          Panel A
        </GlassTabsContent>
        <GlassTabsContent value="b" glass={{ blur: 2.0 }}>
          Panel B
        </GlassTabsContent>
      </GlassTabs>
    )

    // Panel A's WebGL context was destroyed and Panel B's was created
    expect(mockRenderer.destroy).toHaveBeenCalledTimes(1)
    expect(createGlassRendererMock).toHaveBeenCalledTimes(3)
    expect(screen.getByText("Panel B")).toBeTruthy()

    // WebGL fallback test
    cleanup()
    createGlassRendererMock.mockImplementation(() => {
      throw new Error("No WebGL")
    })
    const { container: fallbackContainer } = render(
      <GlassTabs defaultValue="x">
        <GlassTabsList>
          <GlassTabsTrigger value="x">Fallback Tab</GlassTabsTrigger>
        </GlassTabsList>
        <GlassTabsContent value="x" glass={false}>
          Plain Fallback Content
        </GlassTabsContent>
      </GlassTabs>
    )
    expect(
      fallbackContainer.querySelector("[data-glass-primitive='tabs-list']")?.getAttribute("data-glass-fallback")
    ).toBe("true")
  })
})

describe("GlassBadge", () => {
  it("renders variants, sizes, pulse dot, dismissible type='button', and WebGL fallback", () => {
    const onDismiss = vi.fn()
    const { container, rerender } = render(
      <GlassBadge variant="success" size="lg" dot pulse onDismiss={onDismiss} dismissLabel="Remove status">
        Live
      </GlassBadge>
    )

    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)
    expect(screen.getByText("Live")).toBeTruthy()
    const dot = container.querySelector("[aria-hidden='true'].rounded-full")
    expect(dot?.className).toContain("motion-safe:animate-pulse")

    const dismissBtn = screen.getByRole("button", { name: "Remove status" })
    expect(dismissBtn.getAttribute("type")).toBe("button")
    fireEvent.click(dismissBtn)
    expect(onDismiss).toHaveBeenCalledTimes(1)

    // Default dismissLabel
    rerender(
      <GlassBadge variant="warning" size="sm" onDismiss={onDismiss}>
        Beta
      </GlassBadge>
    )
    expect(screen.getByRole("button", { name: "Remove" })).toBeTruthy()

    // Non-staged WebGL fallback
    cleanup()
    createGlassRendererMock.mockImplementation(() => {
      throw new Error("WebGL unavailable")
    })
    const { container: fb } = render(<GlassBadge variant="destructive">Error</GlassBadge>)
    expect(fb.querySelector("[data-glass-primitive='badge']")?.getAttribute("data-glass-fallback")).toBe(
      "true"
    )
  })

  it("handles asChild + dot via Slottable without crashing, suppresses onDismiss under asChild, and supports zero-WebGL staged mode inside GlassStage", () => {
    const onDismiss = vi.fn()
    const { container } = render(
      <GlassBadge asChild dot onDismiss={onDismiss} variant="primary">
        <a href="/docs">Docs tag</a>
      </GlassBadge>
    )

    const link = screen.getByRole("link", { name: "Docs tag" })
    expect(link.getAttribute("href")).toBe("/docs")
    // Dot rendered inside slotted anchor without throwing React.Children.only
    expect(link.querySelector("[aria-hidden='true']")).not.toBeNull()
    // Dismiss button suppressed to prevent nested interactive elements inside <a>
    expect(screen.queryByRole("button")).toBeNull()
    expect(container.querySelector("[data-glass-primitive='badge']")?.className).toContain(
      "has-[:focus-visible]:ring-2"
    )

    // Staged mode: 0 dedicated WebGL contexts, works with onDismiss and asChild, integrates with GlassStage
    cleanup()
    createGlassRendererMock.mockClear()
    const onStagedDismiss = vi.fn()
    const { container: stageContainer } = render(
      <GlassStage>
        <GlassBadge staged variant="outline" onDismiss={onStagedDismiss} dismissLabel="Remove chip">
          Chip A
        </GlassBadge>
        <GlassBadge staged asChild variant="default">
          <a href="/kit">Chip B</a>
        </GlassBadge>
      </GlassStage>
    )

    // Only 1 renderer created (for GlassStage itself), 0 for the two staged GlassBadges
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)
    expect(stageContainer.querySelector("[data-glass-stage]")?.getAttribute("data-glass-stage")).toBe(
      "active"
    )
    const stagedFaces = stageContainer.querySelectorAll("[data-glass-face][data-glass-primitive='badge']")
    expect(stagedFaces).toHaveLength(2)
    expect(stagedFaces[0]?.className).toContain("inline-flex")
    expect(stagedFaces[0]?.className).toContain("[[data-glass-stage=active]_&]:backdrop-blur-none")

    fireEvent.click(screen.getByRole("button", { name: "Remove chip" }))
    expect(onStagedDismiss).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("link", { name: "Chip B" })).toBeTruthy()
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
    const fakeShot = document.createElement("canvas")
    vi.spyOn(captureModule, "captureBackdrop").mockResolvedValue(fakeShot)

    const { container } = render(<GlassButton>Recoverable</GlassButton>)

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

  it("activates CSS fallback when initial DOM capture returns null and recovers when subsequent capture succeeds", async () => {
    const fakeShot = document.createElement("canvas")
    const captureSpy = vi
      .spyOn(captureModule, "captureBackdrop")
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(fakeShot)

    const { container } = render(<GlassCard>Fallback recovery</GlassCard>)
    const root = container.querySelector("[data-slot='glass']")!

    await act(async () => {
      await Promise.resolve()
    })
    expect(captureSpy).toHaveBeenCalledTimes(1)
    expect(root.getAttribute("data-glass-fallback")).toBe("true")

    // Window resize triggers debounced recapture -> succeeds and clears fallback
    vi.useFakeTimers()
    try {
      act(() => {
        window.dispatchEvent(new Event("resize"))
        vi.advanceTimersByTime(200)
      })
      await act(async () => {
        await Promise.resolve()
      })
      expect(captureSpy).toHaveBeenCalledTimes(2)
      expect(root.getAttribute("data-glass-fallback")).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it("ignores scroll events originating inside the glass surface so scrollable modals never trigger recapture storms", async () => {
    const fakeShot = document.createElement("canvas")
    const captureSpy = vi.spyOn(captureModule, "captureBackdrop").mockResolvedValue(fakeShot)
    vi.useFakeTimers()
    try {
      const { container } = render(
        <GlassCard>
          <div data-testid="inner-scroll">Scrollable inner body</div>
        </GlassCard>
      )
      await act(async () => {
        await Promise.resolve()
      })
      const initialCalls = captureSpy.mock.calls.length

      const inner = screen.getByTestId("inner-scroll")
      act(() => {
        inner.dispatchEvent(new Event("scroll", { bubbles: false }))
        vi.advanceTimersByTime(300)
      })
      expect(captureSpy.mock.calls.length).toBe(initialCalls)

      // External window scroll still recaptures
      act(() => {
        window.dispatchEvent(new Event("scroll"))
        vi.advanceTimersByTime(300)
      })
      expect(captureSpy.mock.calls.length).toBeGreaterThan(initialCalls)
      expect(container.querySelector("[data-slot='glass']")).not.toBeNull()
    } finally {
      vi.useRealTimers()
    }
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

  it("respects prefers-reduced-motion: ignores pointermove, skips draws before backdrop loads, and redraws on settings change", async () => {
    const fakeShot = document.createElement("canvas")
    const captureSpy = vi.spyOn(captureModule, "captureBackdrop").mockResolvedValue(fakeShot)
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
      // Initial rAF before async capture resolves must NOT draw an uninitialized black texture
      act(() => {
        while (rafCallbacks.length) rafCallbacks.shift()?.(16)
      })
      expect(mockRenderer.draw).not.toHaveBeenCalled()

      // Resolve async capture -> backdrop uploaded -> draws once
      await act(async () => {
        await Promise.resolve()
        while (rafCallbacks.length) rafCallbacks.shift()?.(24)
      })
      expect(captureSpy).toHaveBeenCalled()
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

    act(() => {
      window.dispatchEvent(new Event("scroll"))
      while (rafCallbacks.length) rafCallbacks.shift()?.(32)
    })
    expect(cropSpy.mock.calls.length).toBeGreaterThan(cropsAfterMount)
    expect(mockRenderer.setBackdrop.mock.calls.length).toBeGreaterThan(backdropUploadsAfterMount)
  })
})

describe("capture.ts scene selection and portal DOM capture", () => {
  it("gives host-scoped img[data-glass-scene] precedence, selects reverse-order intersecting document scenes, skips unloaded scenes when requireLoaded=true, and guards zero-area rects", () => {
    const bgScene = document.createElement("img")
    bgScene.setAttribute("data-glass-scene", "")
    Object.defineProperty(bgScene, "complete", { value: true, configurable: true })
    Object.defineProperty(bgScene, "naturalWidth", { value: 1200, configurable: true })
    vi.spyOn(bgScene, "getBoundingClientRect").mockReturnValue(makeRect(0, 0, 1200, 800))

    const fgScene = document.createElement("img")
    fgScene.setAttribute("data-glass-scene", "")
    Object.defineProperty(fgScene, "complete", { value: true, configurable: true })
    Object.defineProperty(fgScene, "naturalWidth", { value: 1200, configurable: true })
    vi.spyOn(fgScene, "getBoundingClientRect").mockReturnValue(makeRect(100, 100, 800, 500))

    const unloadedTop = document.createElement("img")
    unloadedTop.setAttribute("data-glass-scene", "")
    Object.defineProperty(unloadedTop, "complete", { value: false, configurable: true })
    Object.defineProperty(unloadedTop, "naturalWidth", { value: 0, configurable: true })
    vi.spyOn(unloadedTop, "getBoundingClientRect").mockReturnValue(makeRect(100, 100, 800, 500))

    const offscreenLoaded = document.createElement("img")
    offscreenLoaded.setAttribute("data-glass-scene", "")
    Object.defineProperty(offscreenLoaded, "complete", { value: true, configurable: true })
    Object.defineProperty(offscreenLoaded, "naturalWidth", { value: 1200, configurable: true })
    vi.spyOn(offscreenLoaded, "getBoundingClientRect").mockReturnValue(makeRect(0, -1500, 1200, 800))

    const portalHost = document.createElement("div")
    portalHost.setAttribute("data-glass-over-scene", "")
    const dialogGlass = document.createElement("div")
    vi.spyOn(dialogGlass, "getBoundingClientRect").mockReturnValue(makeRect(200, 200, 300, 200))
    portalHost.appendChild(dialogGlass)

    // When only an intersecting unloaded scene + an offscreen loaded scene exist,
    // requireLoaded returns null (never offscreenLoaded), and requireLoaded=false returns unloadedTop for load binding.
    document.body.append(offscreenLoaded, unloadedTop, portalHost)
    expect(captureModule.findSceneImage(dialogGlass, { requireLoaded: true })).toBeNull()
    expect(captureModule.findSceneImage(dialogGlass, { requireLoaded: false })).toBe(unloadedTop)

    // When both bgScene and fgScene intersect and are loaded, reverse DOM order picks fgScene over bgScene
    unloadedTop.remove()
    document.body.append(bgScene, fgScene)
    expect(captureModule.findSceneImage(dialogGlass, { requireLoaded: true })).toBe(fgScene)

    // Host-scoped scene overrides document scenes
    const localScene = document.createElement("img")
    localScene.setAttribute("data-glass-scene", "")
    Object.defineProperty(localScene, "complete", { value: true, configurable: true })
    Object.defineProperty(localScene, "naturalWidth", { value: 600, configurable: true })
    portalHost.appendChild(localScene)
    expect(captureModule.findSceneImage(dialogGlass, { requireLoaded: true })).toBe(localScene)

    // Zero-area scene rect returns null cleanly (no division-by-zero scale)
    vi.spyOn(localScene, "getBoundingClientRect").mockReturnValue(makeRect(0, 0, 0, 0))
    expect(captureModule.cropBackdropFromScene(dialogGlass, 100, 100)).toBeNull()

    bgScene.remove()
    fgScene.remove()
    offscreenLoaded.remove()
    portalHost.remove()
  })

  it("walks captureBackdrop past [data-slot='glass'] and [data-glass-ignore], prefers fully containing [data-glass-capture], exercises toCanvas filter, and bails out on oversized document.body", async () => {
    const outer = document.createElement("section")
    const card = document.createElement("div")
    card.setAttribute("data-slot", "glass")
    const innerBtn = document.createElement("div")
    innerBtn.setAttribute("data-slot", "glass")
    card.appendChild(innerBtn)
    outer.appendChild(card)
    document.body.appendChild(outer)

    vi.spyOn(outer, "getBoundingClientRect").mockReturnValue(makeRect(0, 0, 400, 300))
    vi.spyOn(innerBtn, "getBoundingClientRect").mockReturnValue(makeRect(20, 20, 100, 40))

    await captureModule.captureBackdrop(innerBtn)
    expect(toCanvasMock).toHaveBeenCalledTimes(1)
    expect(toCanvasMock.mock.calls[0]?.[0]).toBe(outer)

    // Exercise the toCanvas filter directly for [data-glass-ignore], descendants, [data-slot='glass'], parent, regular element, and text node
    const filter = toCanvasMock.mock.calls[0]?.[1]?.filter
    expect(typeof filter).toBe("function")

    const ignoredOverlay = document.createElement("div")
    ignoredOverlay.setAttribute("data-glass-ignore", "")
    const ignoredChild = document.createElement("span")
    ignoredOverlay.appendChild(ignoredChild)
    const normalDiv = document.createElement("div")
    const textNode = document.createTextNode("hello")

    expect(filter!(outer)).toBe(true)
    expect(filter!(normalDiv)).toBe(true)
    expect(filter!(textNode)).toBe(true)
    expect(filter!(card)).toBe(false)
    expect(filter!(ignoredOverlay)).toBe(false)
    expect(filter!(ignoredChild)).toBe(false)

    // Portaled dialog inside [data-glass-ignore] prefers fully containing [data-glass-capture] over partial one
    toCanvasMock.mockClear()
    const partialCapture = document.createElement("div")
    partialCapture.setAttribute("data-glass-capture", "")
    vi.spyOn(partialCapture, "getBoundingClientRect").mockReturnValue(makeRect(0, 0, 100, 100))

    const fullCapture = document.createElement("div")
    fullCapture.setAttribute("data-glass-capture", "")
    vi.spyOn(fullCapture, "getBoundingClientRect").mockReturnValue(makeRect(0, 0, 1000, 800))

    const portalWrapper = document.createElement("div")
    portalWrapper.setAttribute("data-glass-ignore", "")
    const modalGlass = document.createElement("div")
    modalGlass.setAttribute("data-slot", "glass")
    vi.spyOn(modalGlass, "getBoundingClientRect").mockReturnValue(makeRect(200, 200, 300, 250))
    portalWrapper.appendChild(modalGlass)

    document.body.append(fullCapture, partialCapture, portalWrapper)

    await captureModule.captureBackdrop(modalGlass)
    expect(toCanvasMock).toHaveBeenCalledTimes(1)
    expect(toCanvasMock.mock.calls[0]?.[0]).toBe(fullCapture)

    // Without containing [data-glass-capture], oversized document.body bails out before calling toCanvas
    fullCapture.remove()
    toCanvasMock.mockClear()
    vi.spyOn(document.body, "getBoundingClientRect").mockReturnValue(makeRect(0, 0, 2000, 5000))
    const oversizedResult = await captureModule.captureBackdrop(modalGlass)
    expect(oversizedResult).toBeNull()
    expect(toCanvasMock).not.toHaveBeenCalled()

    // Normal-sized document.body uses pixelRatio: 1
    vi.spyOn(document.body, "getBoundingClientRect").mockReturnValue(makeRect(0, 0, 1280, 900))
    await captureModule.captureBackdrop(modalGlass)
    expect(toCanvasMock).toHaveBeenCalledTimes(1)
    expect(toCanvasMock.mock.calls[0]?.[0]).toBe(document.body)
    expect(toCanvasMock.mock.calls[0]?.[1]?.pixelRatio).toBe(1)

    outer.remove()
    partialCapture.remove()
    portalWrapper.remove()
  })
})

describe("GlassInput, GlassTextarea, and GlassLabel", () => {
  it("forwards refs, associates labels, distinguishes aria-invalid='false' from true, handles disabled & htmlSize, and supports WebGL fallback", () => {
    const inputRef = React.createRef<HTMLInputElement>()
    const textareaRef = React.createRef<HTMLTextAreaElement>()
    const labelRef = React.createRef<HTMLLabelElement>()

    const { container, rerender } = render(
      <div>
        <GlassLabel ref={labelRef} htmlFor="slug-field" tone="dark">
          Project slug
        </GlassLabel>
        <GlassInput
          ref={inputRef}
          id="slug-field"
          tone="dark"
          size="lg"
          htmlSize={24}
          aria-invalid="false"
          placeholder="twelveux"
        />
        <GlassTextarea
          ref={textareaRef}
          aria-label="Notes"
          tone="surface"
          aria-invalid={true}
          placeholder="Describe surface"
        />
      </div>
    )

    expect(labelRef.current?.tagName).toBe("LABEL")
    expect(inputRef.current?.tagName).toBe("INPUT")
    expect(textareaRef.current?.tagName).toBe("TEXTAREA")

    const input = screen.getByLabelText("Project slug") as HTMLInputElement
    expect(input).toBe(inputRef.current)
    // size="lg" must not leak to native HTML size; htmlSize=24 must forward cleanly
    expect(input.getAttribute("size")).toBe("24")
    expect(input.getAttribute("data-invalid")).toBeNull()
    expect(
      container.querySelector("[data-glass-primitive='input']")?.getAttribute("data-invalid")
    ).toBeNull()

    const textarea = screen.getByLabelText("Notes") as HTMLTextAreaElement
    expect(textarea.getAttribute("aria-invalid")).toBe("true")
    expect(textarea.getAttribute("data-invalid")).toBe("")
    expect(input.className).toContain("forced-colors:focus-visible:outline-solid")
    expect(textarea.className).toContain("forced-colors:focus-visible:outline-solid")
    expect(
      container.querySelector("[data-glass-primitive='input']")?.className
    ).toContain("border-white/40")
    expect(
      container.querySelector("[data-glass-primitive='textarea']")?.getAttribute("data-invalid")
    ).toBe("")
    expect(createGlassRendererMock).toHaveBeenCalledTimes(2)

    rerender(
      <div>
        <GlassLabel ref={labelRef} htmlFor="slug-field" tone="light" disabled>
          Project slug
        </GlassLabel>
        <GlassInput
          ref={inputRef}
          id="slug-field"
          tone="light"
          aria-invalid="true"
          disabled
        />
      </div>
    )
    expect(input.disabled).toBe(true)
    expect(input.getAttribute("data-disabled")).toBe("")
    expect(input.getAttribute("data-invalid")).toBe("")
    expect(labelRef.current?.getAttribute("data-disabled")).toBe("")

    // WebGL fallback + staged mode
    cleanup()
    createGlassRendererMock.mockImplementation(() => {
      throw new Error("WebGL unavailable")
    })
    const { container: fb } = render(<GlassInput aria-label="Fallback field" />)
    expect(
      fb.querySelector("[data-glass-primitive='input']")?.getAttribute("data-glass-fallback")
    ).toBe("true")

    cleanup()
    createGlassRendererMock.mockReset()
    createGlassRendererMock.mockImplementation(() => mockRenderer)
    const { container: stagedContainer } = render(
      <GlassStage>
        <GlassInput staged aria-label="Staged input" />
        <GlassTextarea staged aria-label="Staged textarea" />
      </GlassStage>
    )
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)
    expect(stagedContainer.querySelectorAll("[data-glass-face]")).toHaveLength(2)
  })
})

describe("GlassSwitch", () => {
  it("supports native button role='switch', controlled/uncontrolled state, touchTarget, disabled/repeat guards, hidden form input, ref forwarding, and fallback", () => {
    const switchRef = React.createRef<HTMLButtonElement>()
    const onCheckedChange = vi.fn()

    const { container, rerender } = render(
      <GlassSwitch
        ref={switchRef}
        aria-label="Enable refraction"
        name="refraction"
        value="enabled"
        onCheckedChange={onCheckedChange}
      />
    )

    const sw = screen.getByRole("switch", { name: "Enable refraction" }) as HTMLButtonElement
    expect(sw).toBe(switchRef.current)
    expect(sw.tagName).toBe("BUTTON")
    expect(sw.getAttribute("type")).toBe("button")
    expect(sw.getAttribute("aria-checked")).toBe("false")
    expect(sw.getAttribute("data-state")).toBe("unchecked")

    // Default touchTarget >= 44px wrapper
    const wrapper = container.querySelector("[data-slot='glass-switch-wrapper']")!
    expect(wrapper.tagName).toBe("DIV")
    expect(wrapper.className).toContain("min-h-11")
    expect(wrapper.className).toContain("min-w-11")

    // Hidden input is disabled while unchecked so unchecked switches do not submit
    const hiddenInput = container.querySelector("input[type='hidden'][name='refraction']") as HTMLInputElement
    expect(hiddenInput).not.toBeNull()
    expect(hiddenInput.disabled).toBe(true)

    // Uncontrolled toggle via click
    fireEvent.click(sw)
    expect(sw.getAttribute("aria-checked")).toBe("true")
    expect(sw.getAttribute("data-state")).toBe("checked")
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(hiddenInput.disabled).toBe(false)

    // Key repeat on Space/Enter is prevented
    const repeatSpace = new KeyboardEvent("keydown", {
      key: " ",
      repeat: true,
      bubbles: true,
      cancelable: true,
    })
    sw.dispatchEvent(repeatSpace)
    expect(repeatSpace.defaultPrevented).toBe(true)

    // Controlled mode + checked + disabled + touchTarget={false}: GrayText wins in WHCM
    onCheckedChange.mockClear()
    rerender(
      <GlassSwitch
        ref={switchRef}
        aria-label="Enable refraction"
        checked={true}
        disabled
        touchTarget={false}
        size="lg"
        onCheckedChange={onCheckedChange}
      />
    )
    expect(sw.disabled).toBe(true)
    expect(sw.className).toContain("data-[disabled]:cursor-not-allowed")
    expect(wrapper.className).not.toContain("min-h-11")
    expect(wrapper.className).toContain("forced-colors:opacity-100")
    fireEvent.click(sw)
    expect(onCheckedChange).not.toHaveBeenCalled()

    // Reduced-motion & disabled forced-colors state classes present on track & thumb (no Highlight collision)
    const track = container.querySelector("[data-slot='glass-switch-track']")!
    const thumb = container.querySelector("[data-slot='glass-switch-thumb']")!
    expect(track.className).toContain("motion-reduce:transition-none")
    expect(track.className).toContain("forced-colors:bg-[ButtonFace]")
    expect(track.className).not.toContain("forced-colors:bg-[Highlight]")
    expect(thumb.className).toContain("motion-reduce:transition-none")
    expect(thumb.className).toContain("forced-colors:bg-[GrayText]")
    expect(thumb.className).not.toContain("forced-colors:bg-[HighlightText]")

    // Staged mode inside GlassStage uses 0 dedicated WebGL contexts
    cleanup()
    createGlassRendererMock.mockClear()
    const { container: stageHost } = render(
      <GlassStage>
        <GlassSwitch staged aria-label="Staged switch" defaultChecked />
      </GlassStage>
    )
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("switch", { name: "Staged switch" }).getAttribute("aria-checked")).toBe("true")
    expect(stageHost.querySelectorAll("[data-glass-face][data-glass-primitive='switch']")).toHaveLength(1)

    // WebGL fallback
    cleanup()
    createGlassRendererMock.mockImplementation(() => {
      throw new Error("WebGL unavailable")
    })
    const { container: fb } = render(<GlassSwitch aria-label="Fallback switch" />)
    expect(
      fb.querySelector("[data-glass-primitive='switch']")?.getAttribute("data-glass-fallback")
    ).toBe("true")
  })
})

describe("GlassSheet", () => {
  it("mounts 0 WebGL contexts while closed, opens with ARIA semantics across all 4 sides, closes via Escape/button, forwards ref + React 19 cleanup, checks scene intersection, and destroys WebGL on close", async () => {
    const contentRef = React.createRef<HTMLDivElement>()

    render(
      <GlassSheet>
        <GlassSheetTrigger asChild>
          <button type="button">Open drawer</button>
        </GlassSheetTrigger>
        <GlassSheetContent ref={contentRef} side="right" tone="dark" backdrop="scene">
          <GlassSheetHeader>
            <GlassSheetTitle>Inspector Sheet</GlassSheetTitle>
            <GlassSheetDescription>Refractive slide-over drawer.</GlassSheetDescription>
          </GlassSheetHeader>
          <GlassSheetFooter>
            <GlassSheetClose asChild>
              <button type="button">Done</button>
            </GlassSheetClose>
          </GlassSheetFooter>
        </GlassSheetContent>
      </GlassSheet>
    )

    expect(screen.queryByRole("dialog")).toBeNull()
    expect(createGlassRendererMock).not.toHaveBeenCalled()

    const trigger = screen.getByRole("button", { name: "Open drawer" })
    trigger.focus()
    fireEvent.click(trigger)

    const sheet = screen.getByRole("dialog", { name: "Inspector Sheet" })
    expect(contentRef.current).toBe(sheet)
    expect(sheet.getAttribute("data-side")).toBe("right")
    expect(sheet.getAttribute("aria-describedby")).toBeTruthy()
    expect(sheet.getAttribute("data-glass-ignore")).toBe("")
    expect(sheet.getAttribute("data-glass-over-scene")).toBe("")
    expect(
      document.querySelector("[data-slot='glass-sheet-overlay']")?.getAttribute("data-glass-ignore")
    ).toBe("")
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)

    const closeBtn = screen.getByRole("button", { name: "Close sheet" })
    expect(closeBtn.className).toContain("size-11")

    // Close via Escape -> destroys WebGL and restores focus
    fireEvent.keyDown(sheet, { key: "Escape" })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(mockRenderer.destroy).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(trigger)

    // Verify all 4 sides & max-h parity on vertical sides + fallback
    cleanup()
    const portalHost = document.createElement("div")
    document.body.appendChild(portalHost)
    createGlassRendererMock.mockImplementation(() => {
      throw new Error("WebGL unavailable")
    })

    const { rerender: rerenderControlled } = render(
      <GlassSheet open>
        <GlassSheetContent container={portalHost} side="right" tone="light" backdrop="capture">
          <GlassSheetHeader>
            <GlassSheetTitle>Side right</GlassSheetTitle>
            <GlassSheetDescription>Testing right drawer.</GlassSheetDescription>
          </GlassSheetHeader>
        </GlassSheetContent>
      </GlassSheet>
    )

    for (const side of ["right", "left", "top", "bottom"] as const) {
      rerenderControlled(
        <GlassSheet open>
          <GlassSheetContent container={portalHost} side={side} tone="light" backdrop="capture">
            <GlassSheetHeader>
              <GlassSheetTitle>Side {side}</GlassSheetTitle>
              <GlassSheetDescription>Testing {side} drawer.</GlassSheetDescription>
            </GlassSheetHeader>
          </GlassSheetContent>
        </GlassSheet>
      )
      const activeSheet = portalHost.querySelector("[role='dialog']")!
      expect(activeSheet.getAttribute("data-side")).toBe(side)
      expect(activeSheet.getAttribute("data-glass-over-scene")).toBeNull()
      const glassEl = portalHost.querySelector("[data-glass-primitive='sheet']")!
      const surfaceEl = portalHost.querySelector("[data-slot='glass-sheet-surface']")!
      expect(glassEl.getAttribute("data-glass-fallback")).toBe("true")
      if (side === "top" || side === "bottom") {
        expect(glassEl.className).toContain("max-h-[65dvh]")
        expect(surfaceEl.className).toContain("max-h-[65dvh]")
      } else {
        expect(glassEl.className).toContain("h-full")
        expect(surfaceEl.className).toContain("h-full")
      }
    }

    // backdrop="auto" checks intersection with mounted sheet bounds (non-overlapping scene -> DOM capture, not blank scene)
    cleanup()
    const sceneImg = document.createElement("img")
    sceneImg.setAttribute("data-glass-scene", "")
    vi.spyOn(sceneImg, "getBoundingClientRect").mockReturnValue(makeRect(0, 0, 400, 400))
    document.body.appendChild(sceneImg)

    const origGetBCR = HTMLElement.prototype.getBoundingClientRect
    const bcrSpy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      if (this.getAttribute("data-slot") === "glass-sheet-content") {
        return makeRect(900, 0, 380, 800)
      }
      return origGetBCR.call(this)
    })

    const cleanupSpy = vi.fn()
    const sheetCallbackRef = (node: HTMLDivElement | null) => {
      if (node) return cleanupSpy
    }
    const { rerender: rerenderAuto } = render(
      <GlassSheet open>
        <GlassSheetContent
          container={portalHost}
          side="right"
          backdrop="auto"
          ref={sheetCallbackRef}
        >
          <GlassSheetHeader>
            <GlassSheetTitle>Non-overlapping scene</GlassSheetTitle>
            <GlassSheetDescription>Falls back to DOM capture cleanly.</GlassSheetDescription>
          </GlassSheetHeader>
        </GlassSheetContent>
      </GlassSheet>
    )
    expect(portalHost.querySelector("[role='dialog']")?.getAttribute("data-glass-over-scene")).toBeNull()

    // Closing invokes React 19 ref cleanup and unmounts dialog cleanly via Radix Presence
    rerenderAuto(
      <GlassSheet open={false}>
        <GlassSheetContent
          container={portalHost}
          side="right"
          backdrop="auto"
          ref={sheetCallbackRef}
        >
          <GlassSheetHeader>
            <GlassSheetTitle>Non-overlapping scene</GlassSheetTitle>
            <GlassSheetDescription>Falls back to DOM capture cleanly.</GlassSheetDescription>
          </GlassSheetHeader>
        </GlassSheetContent>
      </GlassSheet>
    )
    expect(cleanupSpy).toHaveBeenCalledTimes(1)
    expect(portalHost.querySelector("[role='dialog']")).toBeNull()

    bcrSpy.mockRestore()
    sceneImg.remove()
    portalHost.remove()
  })
})

describe("GlassButton forwardRef & findSceneHost opt-out barrier", () => {
  it("forwards refs on GlassButton and respects data-glass-over-scene='false' portal opt-out in capture.ts", () => {
    const btnRef = React.createRef<HTMLButtonElement>()
    render(<GlassButton ref={btnRef}>Ref button</GlassButton>)
    expect(btnRef.current?.tagName).toBe("BUTTON")
    expect(btnRef.current?.textContent).toBe("Ref button")

    const sceneHost = document.createElement("div")
    sceneHost.setAttribute("data-glass-over-scene", "")
    const sceneImg = document.createElement("img")
    sceneImg.setAttribute("data-glass-scene", "")
    Object.defineProperty(sceneImg, "complete", { value: true, configurable: true })
    Object.defineProperty(sceneImg, "naturalWidth", { value: 800, configurable: true })
    const optOutPortal = document.createElement("div")
    optOutPortal.setAttribute("data-glass-over-scene", "false")
    const childGlass = document.createElement("div")
    optOutPortal.appendChild(childGlass)
    sceneHost.append(sceneImg, optOutPortal)
    document.body.appendChild(sceneHost)

    expect(captureModule.findSceneHost(sceneHost)).toBe(sceneHost)
    expect(captureModule.findSceneHost(childGlass)).toBeNull()
    expect(captureModule.findSceneImage(childGlass)).toBeNull()

    sceneHost.remove()
  })
})

describe("GlassPopover", () => {
  it("mounts 0 WebGL contexts closed, manages aria-expanded/aria-controls/focus, dismisses on Escape/outside/close, blocks disabled trigger, and isolates Escape inside GlassSheet", () => {
    const triggerRef = React.createRef<HTMLButtonElement>()
    const contentRef = React.createRef<HTMLDivElement>()
    const outsideBtn = document.createElement("button")
    outsideBtn.type = "button"
    outsideBtn.textContent = "Outside control"
    document.body.appendChild(outsideBtn)

    render(
      <div>
        <GlassPopover>
          <GlassPopoverTrigger ref={triggerRef}>Open options</GlassPopoverTrigger>
          <GlassPopoverContent ref={contentRef} tone="dark" backdrop="capture">
            <button type="button">First action</button>
            <GlassPopoverClose>Dismiss</GlassPopoverClose>
          </GlassPopoverContent>
        </GlassPopover>
        <GlassPopover>
          <GlassPopoverTrigger disabled>Disabled trigger</GlassPopoverTrigger>
          <GlassPopoverContent>Should not open</GlassPopoverContent>
        </GlassPopover>
      </div>
    )

    const trigger = screen.getByRole("button", { name: "Open options" })
    expect(triggerRef.current).toBe(trigger)
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
    expect(trigger.getAttribute("aria-controls")).toBeNull()
    expect(createGlassRendererMock).not.toHaveBeenCalled()

    // Disabled trigger does not open
    fireEvent.click(screen.getByRole("button", { name: "Disabled trigger" }))
    expect(screen.queryByText("Should not open")).toBeNull()

    // Click opens, emits aria-controls & aria-labelledby, moves focus inside, mounts 1 WebGL context
    fireEvent.click(trigger)
    const popover = screen.getByRole("dialog", { name: "Open options" })
    expect(contentRef.current).toBe(popover)
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    expect(trigger.getAttribute("aria-controls")).toBe(popover.id)
    expect(popover.getAttribute("data-glass-ignore")).toBe("")
    // Top-level document.body portals omit data-glass-over-scene for Wave 1-3 compat
    expect(popover.getAttribute("data-glass-over-scene")).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "First action" }))
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)

    // Shift+Tab on first focusable closes popover and restores focus to trigger
    fireEvent.keyDown(window, { key: "Tab", shiftKey: true })
    expect(screen.queryByRole("dialog", { name: "Open options" })).toBeNull()
    expect(document.activeElement).toBe(trigger)
    expect(mockRenderer.destroy).toHaveBeenCalledTimes(1)

    // Re-open -> Tab on last focusable closes popover and advances focus to next focusable
    fireEvent.click(trigger)
    const dismissBtn = screen.getByRole("button", { name: "Dismiss" })
    dismissBtn.focus()
    fireEvent.keyDown(window, { key: "Tab" })
    expect(screen.queryByRole("dialog", { name: "Open options" })).toBeNull()

    // Re-open -> Escape closes and restores focus to trigger
    fireEvent.click(trigger)
    fireEvent.keyDown(window, { key: "Escape" })
    expect(screen.queryByRole("dialog", { name: "Open options" })).toBeNull()
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
    expect(trigger.getAttribute("aria-controls")).toBeNull()
    expect(document.activeElement).toBe(trigger)

    // Re-open -> outside pointerdown dismisses cleanly
    fireEvent.click(trigger)
    expect(screen.getByRole("dialog", { name: "Open options" })).toBeTruthy()
    fireEvent.pointerDown(outsideBtn)
    expect(screen.queryByRole("dialog", { name: "Open options" })).toBeNull()

    // Re-open -> outside focusin dismisses cleanly
    fireEvent.click(trigger)
    expect(screen.getByRole("dialog", { name: "Open options" })).toBeTruthy()
    outsideBtn.focus()
    fireEvent.focusIn(outsideBtn)
    expect(screen.queryByRole("dialog", { name: "Open options" })).toBeNull()

    // Re-open -> GlassPopoverClose dismisses and restores focus
    fireEvent.click(trigger)
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }))
    expect(screen.queryByRole("dialog", { name: "Open options" })).toBeNull()
    expect(document.activeElement).toBe(trigger)

    // asChild child id syncs to aria-labelledby + viewport flip (bottom -> top)
    cleanup()
    const origInnerHeight = window.innerHeight
    Object.defineProperty(window, "innerHeight", { value: 400, configurable: true })
    const bcrSpy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      if (this.id === "custom-popover-btn") return makeRect(40, 350, 120, 40)
      if (this.getAttribute("data-slot") === "glass-popover-content") return makeRect(0, 0, 240, 140)
      return makeRect(0, 0, 0, 0)
    })
    render(
      <GlassPopover>
        <GlassPopoverTrigger asChild>
          <GlassButton id="custom-popover-btn">Custom Trigger</GlassButton>
        </GlassPopoverTrigger>
        <GlassPopoverContent side="bottom">
          <p>Flipped popover</p>
        </GlassPopoverContent>
      </GlassPopover>
    )
    fireEvent.click(screen.getByRole("button", { name: "Custom Trigger" }))
    const flipped = screen.getByRole("dialog", { name: "Custom Trigger" })
    expect(flipped.getAttribute("aria-labelledby")).toBe("custom-popover-btn")
    expect(flipped.getAttribute("data-side")).toBe("top")
    bcrSpy.mockRestore()
    Object.defineProperty(window, "innerHeight", { value: origInnerHeight, configurable: true })

    // Popover inside GlassSheet portals inside [role='dialog'] and Escape closes ONLY the popover
    cleanup()
    render(
      <GlassSheet defaultOpen>
        <GlassSheetContent side="right" backdrop="scene">
          <GlassSheetHeader>
            <GlassSheetTitle>Host Sheet</GlassSheetTitle>
            <GlassSheetDescription>Contains nested popover.</GlassSheetDescription>
          </GlassSheetHeader>
          <GlassPopover>
            <GlassPopoverTrigger>Nested trigger</GlassPopoverTrigger>
            <GlassPopoverContent backdrop="capture">
              <p>Inside popover</p>
            </GlassPopoverContent>
          </GlassPopover>
        </GlassSheetContent>
      </GlassSheet>
    )

    fireEvent.click(screen.getByRole("button", { name: "Nested trigger" }))
    const sheetEl = document.querySelector("[data-slot='glass-sheet-content']")!
    const nestedPopover = document.querySelector("[data-slot='glass-popover-content']")!
    expect(sheetEl.contains(nestedPopover)).toBe(true)
    expect(nestedPopover.getAttribute("data-glass-over-scene")).toBe("false")

    fireEvent.keyDown(window, { key: "Escape" })
    expect(document.querySelector("[data-slot='glass-popover-content']")).toBeNull()
    expect(document.querySelector("[data-slot='glass-sheet-content']")).not.toBeNull()

    // WebGL fallback
    cleanup()
    createGlassRendererMock.mockImplementation(() => {
      throw new Error("WebGL unavailable")
    })
    render(
      <GlassPopover defaultOpen>
        <GlassPopoverTrigger>Fallback trigger</GlassPopoverTrigger>
        <GlassPopoverContent>Fallback popover</GlassPopoverContent>
      </GlassPopover>
    )
    expect(
      document
        .querySelector("[data-glass-primitive='popover']")
        ?.getAttribute("data-glass-fallback")
    ).toBe("true")

    outsideBtn.remove()
  })
})

describe("GlassSelect", () => {
  it("associates labels via htmlFor/id, displays initial label before open, supports full keyboard & typeahead nav, skips disabled items, enforces >=44px tap targets, invalid/disabled/staged/fallback states, and isolates Escape inside GlassSheet", () => {
    const triggerRef = React.createRef<HTMLButtonElement>()
    const onValueChange = vi.fn()

    const { container } = render(
      <div>
        <GlassLabel htmlFor="channel-select">Release channel</GlassLabel>
        <GlassSelect
          defaultValue="preview"
          name="channel"
          required
          onValueChange={onValueChange}
        >
          <GlassSelectTrigger ref={triggerRef} id="channel-select" aria-invalid="false">
            <GlassSelectValue placeholder="Choose channel" />
          </GlassSelectTrigger>
          <GlassSelectContent backdrop="capture">
            <GlassSelectGroup>
              <GlassSelectLabel>Channels</GlassSelectLabel>
              <GlassSelectItem value="production">Production</GlassSelectItem>
              <GlassSelectItem value="preview">Preview Build</GlassSelectItem>
              <GlassSelectItem value="disabled-opt" disabled>
                Deprecated
              </GlassSelectItem>
              <GlassSelectItem value="__proto__">Canary Edge</GlassSelectItem>
            </GlassSelectGroup>
          </GlassSelectContent>
        </GlassSelect>
      </div>
    )

    const trigger = screen.getByLabelText("Release channel") as HTMLButtonElement
    expect(trigger).toBe(triggerRef.current)
    expect(trigger.getAttribute("role")).toBe("combobox")
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
    expect(trigger.getAttribute("aria-controls")).toBeNull()
    expect(trigger.getAttribute("aria-required")).toBe("true")
    expect(trigger.className).toContain("min-h-11")
    expect(trigger.getAttribute("data-invalid")).toBeNull()
    // Displays human-readable label synchronously BEFORE first open (0 WebGL popups)
    expect(trigger.textContent).toContain("Preview Build")
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)

    const hiddenInput = container.querySelector("input[type='hidden'][name='channel']") as HTMLInputElement
    expect(hiddenInput.value).toBe("preview")

    // Keyboard open with ArrowDown -> skips disabled option -> lands on "__proto__" ("Canary Edge")
    trigger.focus()
    fireEvent.keyDown(trigger, { key: "ArrowDown" })
    const listbox = screen.getByRole("listbox")
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    expect(trigger.getAttribute("aria-controls")).toBe(listbox.id)
    expect(listbox.getAttribute("aria-labelledby")).toBe("channel-select")
    expect(
      document.querySelector("[data-slot='glass-select-content']")?.getAttribute("data-glass-over-scene")
    ).toBeNull()

    // GlassSelectGroup aria-labelledby links to GlassSelectLabel (role="presentation")
    const groupEl = screen.getByRole("group")
    const groupLabelEl = document.querySelector("[data-slot='glass-select-label']")!
    expect(groupLabelEl.getAttribute("role")).toBe("presentation")
    expect(groupEl.getAttribute("aria-labelledby")).toBe(groupLabelEl.id)

    // Move down from "preview" (idx 1) -> skips "disabled-opt" (idx 2) -> highlights "__proto__" (idx 3)
    fireEvent.keyDown(trigger, { key: "ArrowDown" })
    const canaryOpt = screen.getByRole("option", { name: "Canary Edge" })
    expect(trigger.getAttribute("aria-activedescendant")).toBe(canaryOpt.id)
    expect(canaryOpt.className).toContain("min-h-11")

    // Home jumps to first ("Production"), End jumps to last ("Canary Edge")
    fireEvent.keyDown(trigger, { key: "Home" })
    expect(trigger.getAttribute("aria-activedescendant")).toBe(
      screen.getByRole("option", { name: "Production" }).id
    )
    fireEvent.keyDown(trigger, { key: "End" })
    expect(trigger.getAttribute("aria-activedescendant")).toBe(canaryOpt.id)

    // ArrowUp moves back to "Preview Build", skipping disabled item
    fireEvent.keyDown(trigger, { key: "ArrowUp" })
    expect(trigger.getAttribute("aria-activedescendant")).toBe(
      screen.getByRole("option", { name: "Preview Build" }).id
    )

    // Typeahead "pro" jumps to "Production" and Enter selects it
    fireEvent.keyDown(trigger, { key: "p" })
    fireEvent.keyDown(trigger, { key: "r" })
    fireEvent.keyDown(trigger, { key: "o" })
    expect(trigger.getAttribute("aria-activedescendant")).toBe(
      screen.getByRole("option", { name: "Production" }).id
    )
    fireEvent.keyDown(trigger, { key: "Enter" })
    expect(onValueChange).toHaveBeenCalledWith("production")
    expect(trigger.textContent).toContain("Production")
    expect(screen.queryByRole("listbox")).toBeNull()
    expect(hiddenInput.value).toBe("production")

    // Re-open via Space -> move to Canary -> Escape -> click-reopen resets stale activeIndex to Production
    fireEvent.keyDown(trigger, { key: " " })
    expect(screen.getByRole("listbox")).toBeTruthy()
    fireEvent.keyDown(trigger, { key: "End" })
    expect(trigger.getAttribute("aria-activedescendant")).toBe(
      screen.getByRole("option", { name: "Canary Edge" }).id
    )
    fireEvent.keyDown(window, { key: "Escape" })
    expect(screen.queryByRole("listbox")).toBeNull()
    expect(trigger.textContent).toContain("Production")

    // Click-reopen focuses trigger (macOS WebKit/Firefox) and resets highlight to selected option ("Production")
    trigger.blur()
    fireEvent.click(trigger)
    expect(document.activeElement).toBe(trigger)
    expect(trigger.getAttribute("aria-activedescendant")).toBe(
      screen.getByRole("option", { name: "Production" }).id
    )
    fireEvent.keyDown(window, { key: "Escape" })

    // Local tone="light" override on GlassSelectContent applies light active-option contrast
    cleanup()
    render(
      <GlassSelect defaultValue="a" tone="dark">
        <GlassSelectTrigger aria-label="Tone override select" tone="light">
          <GlassSelectValue placeholder="Choose" />
        </GlassSelectTrigger>
        <GlassSelectContent tone="light">
          <GlassSelectItem value="a">Alpha</GlassSelectItem>
        </GlassSelectContent>
      </GlassSelect>
    )
    fireEvent.click(screen.getByRole("combobox", { name: "Tone override select" }))
    const alphaOpt = screen.getByRole("option", { name: "Alpha" })
    expect(alphaOpt.className).toContain("bg-slate-900/12")
    expect(alphaOpt.className).not.toContain("bg-white/18")

    // Invalid & disabled state
    cleanup()
    render(
      <div>
        <GlassLabel htmlFor="channel-select" disabled>
          Release channel
        </GlassLabel>
        <GlassSelect value="production" disabled>
          <GlassSelectTrigger ref={triggerRef} id="channel-select" aria-invalid="true">
            <GlassSelectValue />
          </GlassSelectTrigger>
          <GlassSelectContent>
            <GlassSelectItem value="production">Production</GlassSelectItem>
          </GlassSelectContent>
        </GlassSelect>
      </div>
    )
    const disabledTrigger = screen.getByLabelText("Release channel") as HTMLButtonElement
    expect(disabledTrigger.disabled).toBe(true)
    expect(disabledTrigger.getAttribute("data-invalid")).toBe("")
    expect(disabledTrigger.getAttribute("data-disabled")).toBe("")
    fireEvent.click(disabledTrigger)
    expect(screen.queryByRole("listbox")).toBeNull()

    // Staged mode inside GlassStage uses 0 dedicated WebGL contexts even when open
    cleanup()
    createGlassRendererMock.mockClear()
    const { container: stageHost } = render(
      <GlassStage>
        <GlassSelect defaultValue="a" staged>
          <GlassSelectTrigger aria-label="Staged select">
            <GlassSelectValue />
          </GlassSelectTrigger>
          <GlassSelectContent>
            <GlassSelectItem value="a">Alpha</GlassSelectItem>
            <GlassSelectItem value="b">Beta</GlassSelectItem>
          </GlassSelectContent>
        </GlassSelect>
      </GlassStage>
    )
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole("combobox", { name: "Staged select" }))
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)
    expect(stageHost.querySelectorAll("[data-glass-face][data-glass-primitive='select']")).toHaveLength(1)

    // WebGL fallback
    cleanup()
    createGlassRendererMock.mockImplementation(() => {
      throw new Error("WebGL unavailable")
    })
    const { container: fb } = render(
      <GlassSelect defaultValue="a">
        <GlassSelectTrigger aria-label="Fallback select">
          <GlassSelectValue />
        </GlassSelectTrigger>
        <GlassSelectContent>
          <GlassSelectItem value="a">Alpha</GlassSelectItem>
        </GlassSelectContent>
      </GlassSelect>
    )
    expect(
      fb.querySelector("[data-glass-primitive='select']")?.getAttribute("data-glass-fallback")
    ).toBe("true")
  })
})

describe("GlassTooltip", () => {
  it("mounts 0 WebGL contexts closed, merges aria-describedby in asChild mode, opens on focus & hover with WCAG 1.4.13 hoverable persistence, suppresses touch tap focus, and dismisses on Escape without moving focus", () => {
    vi.useFakeTimers()
    try {
      const onOpenChange = vi.fn()
      render(
        <GlassTooltipProvider delayDuration={100}>
          <GlassTooltip onOpenChange={onOpenChange}>
            <GlassTooltipTrigger asChild>
              <button type="button" aria-describedby="existing-hint">
                Optical help
              </button>
            </GlassTooltipTrigger>
            <GlassTooltipContent side="top" backdrop="capture">
              Index of refraction controls lens bending.
            </GlassTooltipContent>
          </GlassTooltip>
        </GlassTooltipProvider>
      )

      const trigger = screen.getByRole("button", { name: "Optical help" })
      expect(trigger.getAttribute("aria-describedby")).toBe("existing-hint")
      expect(screen.queryByRole("tooltip")).toBeNull()
      expect(createGlassRendererMock).not.toHaveBeenCalled()

      // Mouse pointerdown -> focus must NOT flash tooltip open or fire redundant onOpenChange(false)
      fireEvent.pointerDown(trigger, { pointerType: "mouse" })
      trigger.focus()
      fireEvent.focus(trigger)
      expect(screen.queryByRole("tooltip")).toBeNull()
      expect(onOpenChange).not.toHaveBeenCalled()
      fireEvent.click(trigger)
      fireEvent.blur(trigger)

      // Keyboard focus opens immediately and merges aria-describedby without clobbering existing-hint
      trigger.focus()
      fireEvent.focus(trigger)
      const tooltip = screen.getByRole("tooltip")
      expect(tooltip.textContent).toContain("Index of refraction")
      expect(trigger.getAttribute("aria-describedby")).toBe(`existing-hint ${tooltip.id}`)
      expect(tooltip.getAttribute("data-glass-ignore")).toBe("")
      expect(tooltip.getAttribute("data-glass-over-scene")).toBeNull()
      expect(createGlassRendererMock).toHaveBeenCalledTimes(1)
      expect(onOpenChange).toHaveBeenCalledTimes(1)
      expect(onOpenChange).toHaveBeenLastCalledWith(true)

      // WCAG 1.4.13 Persistence: brushing pointer off trigger while focused keeps tooltip open
      fireEvent.pointerLeave(trigger, { pointerType: "mouse" })
      act(() => {
        vi.advanceTimersByTime(200)
      })
      expect(screen.getByRole("tooltip")).toBeTruthy()

      // Escape dismisses tooltip without stealing focus from trigger
      fireEvent.keyDown(window, { key: "Escape" })
      expect(screen.queryByRole("tooltip")).toBeNull()
      expect(trigger.getAttribute("aria-describedby")).toBe("existing-hint")
      expect(document.activeElement).toBe(trigger)
      expect(onOpenChange).toHaveBeenLastCalledWith(false)

      // Hover opens after delayDuration and stays open when pointer enters tooltip content
      fireEvent.pointerEnter(trigger, { pointerType: "mouse" })
      act(() => {
        vi.advanceTimersByTime(100)
      })
      const hoverTooltip = screen.getByRole("tooltip")
      expect(hoverTooltip.className).toContain("pointer-events-auto")
      fireEvent.pointerLeave(trigger, { pointerType: "mouse" })
      fireEvent.pointerEnter(hoverTooltip, { pointerType: "mouse" })
      act(() => {
        vi.advanceTimersByTime(200)
      })
      expect(screen.getByRole("tooltip")).toBeTruthy()
      fireEvent.pointerLeave(hoverTooltip, { pointerType: "mouse" })
      act(() => {
        vi.advanceTimersByTime(150)
      })
      expect(screen.queryByRole("tooltip")).toBeNull()

      // Touch tap suppresses sticky tooltip on focus; pointercancel / later keyboard Tab still opens
      fireEvent.pointerDown(trigger, { pointerType: "touch" })
      fireEvent.focus(trigger)
      expect(screen.queryByRole("tooltip")).toBeNull()
      fireEvent.pointerCancel(trigger, { pointerType: "touch" })
      act(() => {
        vi.advanceTimersByTime(700)
      })
      fireEvent.focus(trigger)
      expect(screen.getByRole("tooltip")).toBeTruthy()
      fireEvent.blur(trigger)
      expect(screen.queryByRole("tooltip")).toBeNull()
    } finally {
      vi.useRealTimers()
    }

    // WebGL fallback
    cleanup()
    createGlassRendererMock.mockImplementation(() => {
      throw new Error("WebGL unavailable")
    })
    render(
      <GlassTooltip defaultOpen>
        <GlassTooltipTrigger>Fallback info</GlassTooltipTrigger>
        <GlassTooltipContent>Fallback tooltip</GlassTooltipContent>
      </GlassTooltip>
    )
    expect(
      document
        .querySelector("[data-glass-primitive='tooltip']")
        ?.getAttribute("data-glass-fallback")
    ).toBe("true")
  })
})

describe("GlassFormDrawer starter block", () => {
  it("composes all 6 primitives with zero nested active Glass surfaces, validates empty name, isolates GlassSelect Escape inside GlassSheet, submits updated values, and announces status outside the closing sheet", async () => {
    const onSubmit = vi.fn()
    render(<GlassFormDrawer onSubmit={onSubmit} />)

    // Closed: 1 WebGL context (GlassButton trigger), sheet unmounted
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("dialog")).toBeNull()

    const trigger = screen.getByRole("button", { name: "Open form drawer" })
    fireEvent.click(trigger)

    const sheet = screen.getByRole("dialog", { name: "Workspace settings" })
    // Open: strictly 1 additional active Glass (GlassSheetContent), zero nested non-staged Glass inside sheet
    expect(createGlassRendererMock).toHaveBeenCalledTimes(2)
    expect(
      sheet.querySelectorAll("[data-slot='glass']:not([data-staged='true'])")
    ).toHaveLength(1)

    // Validation on empty workspace name
    const nameInput = screen.getByLabelText("Workspace slug") as HTMLInputElement
    fireEvent.change(nameInput, { target: { value: "   " } })
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))
    expect(screen.getByRole("alert").textContent).toContain("Enter a workspace slug")
    expect(nameInput.getAttribute("aria-invalid")).toBe("true")
    expect(document.activeElement).toBe(nameInput)
    expect(onSubmit).not.toHaveBeenCalled()

    // Fix name, open GlassSelect inside sheet, press Escape -> closes ONLY select, sheet stays open
    fireEvent.change(nameInput, { target: { value: "glass-lab" } })
    const selectTrigger = screen.getByLabelText("Release channel")
    fireEvent.click(selectTrigger)
    expect(screen.getByRole("listbox")).toBeTruthy()
    expect(sheet.contains(document.querySelector("[data-slot='glass-select-content']")!)).toBe(true)

    fireEvent.keyDown(window, { key: "Escape" })
    expect(screen.queryByRole("listbox")).toBeNull()
    expect(screen.getByRole("dialog", { name: "Workspace settings" })).toBeTruthy()

    // Re-open GlassSelect and pick "Canary" -> sheet stays open!
    fireEvent.click(selectTrigger)
    fireEvent.click(screen.getByRole("option", { name: "Canary" }))
    expect(screen.queryByRole("listbox")).toBeNull()
    expect(screen.getByRole("dialog", { name: "Workspace settings" })).toBeTruthy()
    expect(selectTrigger.textContent).toContain("Canary")

    // Toggle GlassSwitch
    const sw = screen.getByRole("switch", { name: "Live WebGL refraction" })
    fireEvent.click(sw)
    expect(sw.getAttribute("aria-checked")).toBe("false")

    // Submit valid form -> closes sheet & announces in persistent outer live status region
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })

    expect(onSubmit).toHaveBeenCalledWith({
      workspaceName: "glass-lab",
      channel: "canary",
      notes: "Refractive slide-over form block with zero nested WebGL contexts.",
      liveRefraction: false,
    })
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(screen.getByRole("status").textContent).toContain("Saved settings for glass-lab (canary)")

    // Reopening clears statusMessage so saving identical values twice still announces cleanly
    fireEvent.click(trigger)
    expect(screen.getByRole("status").textContent).toBe("")
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(screen.getByRole("status").textContent).toContain("Saved settings for glass-lab (canary)")
  })
})

describe("GlassCommandPalette starter block", () => {
  it("opens via trigger with initial focus on combobox, zero nested active Glass, full keyboard nav (Arrow/Home/End/Enter/Escape), grouped case-insensitive filtering, empty state reset, and WebGL fallback", async () => {
    const onSelect = vi.fn()
    render(<GlassCommandPalette onSelect={onSelect} />)

    // Closed: 1 WebGL context (default GlassButton trigger), dialog unmounted
    expect(createGlassRendererMock).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("dialog")).toBeNull()

    const trigger = screen.getByRole("button", { name: /open command palette/i })
    fireEvent.click(trigger)

    const dialog = screen.getByRole("dialog", { name: "Command palette" })
    expect(createGlassRendererMock).toHaveBeenCalledTimes(2)
    // Strictly 1 non-staged Glass surface inside the dialog (GlassDialogContent itself; GlassInput & GlassBadge are staged)
    expect(
      dialog.querySelectorAll("[data-slot='glass']:not([data-staged='true'])")
    ).toHaveLength(1)

    // Dedicated >=44px close button
    const closeBtn = screen.getByRole("button", { name: "Close command palette" })
    expect(closeBtn.className).toContain("size-11")

    const combobox = screen.getByRole("combobox", { name: "Search commands" }) as HTMLInputElement
    expect(document.activeElement).toBe(combobox)
    const listbox = screen.getByRole("listbox", { name: "Available commands" })
    expect(combobox.getAttribute("aria-controls")).toBe(listbox.id)
    expect(combobox.getAttribute("aria-expanded")).toBe("true")

    const options = screen.getAllByRole("option")
    expect(options.length).toBeGreaterThan(5)
    expect(combobox.getAttribute("aria-activedescendant")).toBe(options[0].id)

    // ArrowDown moves to second option
    fireEvent.keyDown(combobox, { key: "ArrowDown" })
    expect(combobox.getAttribute("aria-activedescendant")).toBe(options[1].id)

    // End jumps to last ENABLED option (skips disabled last option "Experimental Caustics Pass")
    fireEvent.keyDown(combobox, { key: "End" })
    const lastEnabled = options[options.length - 2]
    expect(lastEnabled.getAttribute("aria-disabled")).toBeNull()
    expect(combobox.getAttribute("aria-activedescendant")).toBe(lastEnabled.id)

    // ArrowDown from last enabled wraps to first enabled (skipping disabled)
    fireEvent.keyDown(combobox, { key: "ArrowDown" })
    expect(combobox.getAttribute("aria-activedescendant")).toBe(options[0].id)

    // ArrowUp wraps back to last enabled
    fireEvent.keyDown(combobox, { key: "ArrowUp" })
    expect(combobox.getAttribute("aria-activedescendant")).toBe(lastEnabled.id)

    // Home jumps to first enabled when query is empty
    fireEvent.keyDown(combobox, { key: "Home" })
    expect(combobox.getAttribute("aria-activedescendant")).toBe(options[0].id)

    // Live case-insensitive filtering across groups + keywords
    fireEvent.change(combobox, { target: { value: "LATTE" } })
    const filteredOptions = screen.getAllByRole("option")
    expect(filteredOptions).toHaveLength(1)
    expect(filteredOptions[0].textContent).toContain("Preview Catppuccin Latte")

    // Empty state: omits listbox, clears aria-controls & aria-activedescendant, Clear button refocuses input
    fireEvent.change(combobox, { target: { value: "nonexistent-xyz-cmd" } })
    expect(screen.queryByRole("listbox")).toBeNull()
    expect(combobox.getAttribute("aria-expanded")).toBe("false")
    expect(combobox.getAttribute("aria-controls")).toBeNull()
    expect(combobox.getAttribute("aria-activedescendant")).toBeNull()
    expect(
      document.querySelector("[data-slot='glass-command-empty']")?.textContent
    ).toContain('No commands match "nonexistent-xyz-cmd"')

    const clearBtn = screen.getByRole("button", { name: "Clear search" })
    expect(clearBtn.className).toContain("min-h-11")
    fireEvent.click(clearBtn)
    expect(combobox.value).toBe("")
    expect(document.activeElement).toBe(combobox)
    expect(screen.getByRole("listbox")).toBeTruthy()

    // Filter + Enter executes active command, closes dialog, and announces in outer polite live region
    fireEvent.change(combobox, { target: { value: "glassstage" } })
    fireEvent.keyDown(combobox, { key: "Enter" })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 25))
    })
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "nav-kit", label: "Inspect GlassStage Kit" })
    )
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(screen.getByRole("status").textContent).toContain("Executed command: Inspect GlassStage Kit")

    // Reopen verifies query reset & Escape dismisses cleanly
    fireEvent.click(trigger)
    const reopenedInput = screen.getByRole("combobox", { name: "Search commands" }) as HTMLInputElement
    expect(reopenedInput.value).toBe("")
    fireEvent.keyDown(reopenedInput, { key: "Escape" })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(screen.queryByRole("dialog")).toBeNull()

    // WebGL-unavailable fallback
    cleanup()
    createGlassRendererMock.mockImplementation(() => {
      throw new Error("WebGL unavailable")
    })
    render(<GlassCommandPalette defaultOpen />)
    expect(
      document
        .querySelector("[data-glass-primitive='dialog']")
        ?.getAttribute("data-glass-fallback")
    ).toBe("true")
  })

  it("keeps Cmd/Ctrl+K off by default and when opted in ignores typing inside input, textarea, select, and nested contenteditable", () => {
    // Off by default
    render(<GlassCommandPalette />)
    fireEvent.keyDown(window, { key: "k", metaKey: true })
    expect(screen.queryByRole("dialog")).toBeNull()

    // Opt-in enabled + trigger={null}
    cleanup()
    render(
      <div>
        <input aria-label="External input" />
        <textarea aria-label="External textarea" />
        <select aria-label="External select">
          <option value="a">A</option>
        </select>
        <div contentEditable suppressContentEditableWarning data-testid="editable-host">
          <span data-testid="editable-child">Editable span</span>
        </div>
        <button type="button">Outside button</button>
        <GlassCommandPalette enableHotkey trigger={null} />
      </div>
    )

    // No default trigger rendered when trigger={null}
    expect(screen.queryByRole("button", { name: /open command palette/i })).toBeNull()

    // Ignored inside input, textarea, select, and nested contenteditable
    fireEvent.keyDown(screen.getByLabelText("External input"), { key: "k", metaKey: true })
    fireEvent.keyDown(screen.getByLabelText("External textarea"), { key: "k", ctrlKey: true })
    fireEvent.keyDown(screen.getByLabelText("External select"), { key: "k", metaKey: true })
    const editableChild = screen.getByTestId("editable-child")
    Object.defineProperty(editableChild, "isContentEditable", { value: true, configurable: true })
    fireEvent.keyDown(editableChild, { key: "k", metaKey: true })
    expect(screen.queryByRole("dialog")).toBeNull()

    // Opens cleanly from a non-editable element and toggles closed on repeat Cmd+K
    const outsideBtn = screen.getByRole("button", { name: "Outside button" })
    outsideBtn.focus()
    fireEvent.keyDown(outsideBtn, { key: "k", metaKey: true })
    expect(screen.getByRole("dialog", { name: "Command palette" })).toBeTruthy()

    fireEvent.keyDown(window, { key: "k", metaKey: true })
    expect(screen.queryByRole("dialog")).toBeNull()

    // Blocked while an open Radix GlassSheet ([role="dialog"][data-state="open"], no aria-modal) is active
    cleanup()
    render(
      <div>
        <GlassSheet defaultOpen>
          <GlassSheetContent>
            <GlassSheetHeader>
              <GlassSheetTitle>Open sheet</GlassSheetTitle>
              <GlassSheetDescription>Blocks Cmd+K stacking</GlassSheetDescription>
            </GlassSheetHeader>
          </GlassSheetContent>
        </GlassSheet>
        <GlassCommandPalette enableHotkey trigger={null} />
      </div>
    )
    fireEvent.keyDown(window, { key: "k", metaKey: true })
    expect(screen.queryByRole("dialog", { name: "Command palette" })).toBeNull()
  })

  it("navigates interleaved non-contiguous groups in rendered visual order, sizes inline clear button >=44px, and announces inside open dialog when closeOnSelect is false", () => {
    const onSelect = vi.fn()
    render(
      <GlassCommandPalette
        defaultOpen
        closeOnSelect={false}
        onSelect={onSelect}
        commands={[
          { id: "nav-1", label: "Nav First", group: "Nav" },
          { id: "act-1", label: "Action Middle", group: "Actions" },
          { id: "nav-2", label: "Nav Second", group: "Nav" },
        ]}
      />
    )

    const combobox = screen.getByRole("combobox", { name: "Search commands" })
    const options = screen.getAllByRole("option")
    // Visual render order groups Nav items together before Actions
    expect(options.map((o) => o.textContent)).toEqual([
      "Nav First",
      "Nav Second",
      "Action Middle",
    ])
    expect(combobox.getAttribute("aria-activedescendant")).toBe(options[0].id)

    fireEvent.keyDown(combobox, { key: "ArrowDown" })
    expect(combobox.getAttribute("aria-activedescendant")).toBe(options[1].id)

    fireEvent.keyDown(combobox, { key: "End" })
    expect(combobox.getAttribute("aria-activedescendant")).toBe(options[2].id)

    // Inline clear button uses >=44px size-11 class
    fireEvent.change(combobox, { target: { value: "Nav" } })
    const inlineClear = screen.getByRole("button", { name: "Clear search query" })
    expect(inlineClear.className).toContain("size-11")
    fireEvent.click(inlineClear)

    // Executing with closeOnSelect={false} keeps dialog open and updates inner dialog live region
    fireEvent.keyDown(combobox, { key: "Enter" })
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "nav-1" }))
    const dialog = screen.getByRole("dialog", { name: "Command palette" })
    const innerStatus = dialog.querySelector("[role='status']")
    expect(innerStatus?.textContent).toContain("Executed command: Nav First")
  })
})

describe("GlassSettingsShell starter block", () => {
  it("renders all 4 sections with constant 3-context non-nested WebGL budget, handles cross-tab validation focus, saves/resets pure client state, and supports WebGL fallback", async () => {
    const onSave = vi.fn()
    const onReset = vi.fn()
    const { container } = render(
      <GlassSettingsShell onSave={onSave} onReset={onReset} />
    )

    // Strictly 3 sibling non-staged Glass instances (GlassTabsList + persistent GlassCard + sibling Save GlassButton)
    expect(createGlassRendererMock).toHaveBeenCalledTimes(3)
    expect(
      container.querySelectorAll("[data-slot='glass']:not([data-staged='true'])")
    ).toHaveLength(3)
    // Zero nested non-staged Glass inside another non-staged Glass
    expect(
      container.querySelectorAll(
        "[data-slot='glass']:not([data-staged='true']) [data-slot='glass']:not([data-staged='true'])"
      )
    ).toHaveLength(0)

    // All 4 section tabs render with >=44px tap targets and strictly zero billing tab
    const profileTab = screen.getByRole("tab", { name: /profile/i })
    const appearanceTab = screen.getByRole("tab", { name: /appearance/i })
    const notificationsTab = screen.getByRole("tab", { name: /notifications/i })
    const securityTab = screen.getByRole("tab", { name: /security/i })
    for (const tab of [profileTab, appearanceTab, notificationsTab, securityTab]) {
      expect(tab.className).toContain("min-h-11")
    }
    expect(screen.queryByRole("tab", { name: /billing/i })).toBeNull()

    // Edit Profile display name to empty, switch to Security tab -> WebGL count must NOT grow across tabs!
    const displayNameInput = screen.getByLabelText("Display name") as HTMLInputElement
    fireEvent.change(displayNameInput, { target: { value: "   " } })
    expect(screen.getByText("Unsaved changes")).toBeTruthy()

    fireEvent.mouseDown(appearanceTab)
    fireEvent.click(appearanceTab)
    expect(screen.getByRole("switch", { name: "Live WebGL refraction" })).toBeTruthy()

    fireEvent.mouseDown(notificationsTab)
    fireEvent.click(notificationsTab)
    expect(screen.getByRole("switch", { name: "Registry release notes" })).toBeTruthy()

    fireEvent.mouseDown(securityTab)
    fireEvent.click(securityTab)
    expect(screen.getByLabelText("Trusted device label")).toBeTruthy()
    expect(createGlassRendererMock).toHaveBeenCalledTimes(3)

    // Click Save from Security tab -> cross-tab validation switches back to Profile and focuses Display name post-commit
    fireEvent.click(screen.getByRole("button", { name: "Save settings" }))
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(onSave).not.toHaveBeenCalled()
    expect(screen.getByRole("alert").textContent).toContain("Enter a display name")
    const refocusedInput = screen.getByLabelText("Display name") as HTMLInputElement
    expect(refocusedInput.getAttribute("aria-invalid")).toBe("true")
    expect(document.activeElement).toBe(refocusedInput)

    // Fix Display name, toggle switches across sections, and save twice (verifying distinct announcements)
    fireEvent.change(refocusedInput, { target: { value: "Jordan Lee" } })
    fireEvent.mouseDown(appearanceTab)
    fireEvent.click(appearanceTab)
    const refractionSwitch = screen.getByRole("switch", { name: "Live WebGL refraction" })
    fireEvent.click(refractionSwitch)
    expect(refractionSwitch.getAttribute("aria-checked")).toBe("false")

    fireEvent.click(screen.getByRole("button", { name: "Save settings" }))
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave).toHaveBeenLastCalledWith(
      expect.objectContaining({
        displayName: "Jordan Lee",
        liveRefraction: false,
      })
    )
    expect(screen.getByRole("status").textContent).toBe("Saved settings for Jordan Lee.")
    expect(screen.getByText("Saved")).toBeTruthy()

    // Duplicate save produces a fresh status announcement string
    fireEvent.click(screen.getByRole("button", { name: "Save settings" }))
    expect(screen.getByRole("status").textContent).toBe("Saved settings for Jordan Lee (save #2).")

    // Reset restores defaults and announces reset
    const resetBtn = screen.getByRole("button", { name: /reset defaults/i })
    expect(resetBtn.className).toContain("min-h-11")
    fireEvent.click(resetBtn)
    expect(onReset).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("status").textContent).toContain("Restored default settings")

    // WebGL-unavailable fallback
    cleanup()
    createGlassRendererMock.mockImplementation(() => {
      throw new Error("WebGL unavailable")
    })
    const { container: fallbackContainer } = render(<GlassSettingsShell />)
    expect(
      fallbackContainer
        .querySelector("[data-glass-primitive='card']")
        ?.getAttribute("data-glass-fallback")
    ).toBe("true")
  })
})
