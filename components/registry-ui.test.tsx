// @vitest-environment happy-dom

import * as React from "react"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { DocsThemePreviewShell } from "@/components/docs-theme-preview-shell"
import { DocsWave4Showcase } from "@/components/docs-wave4-showcase"
import { DocsWave5Showcase } from "@/components/docs-wave5-showcase"
import { OpenInV0Button } from "@/components/open-in-v0-button"
import { RegistryShowcase } from "@/components/registry-showcase"
import { ALL_PRIMITIVES_INSTALL_CMD, REGISTRY_ITEMS, SITE_URL } from "@/lib/registry-meta"
import { cropBackdropFromScene } from "@/registry/twelveux/glass/capture"
import { Glass } from "@/registry/twelveux/glass/glass"
import { GlassText } from "@/registry/twelveux/glass/glass-text"

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe("OpenInV0Button", () => {
  it("falls back to SITE_URL, encodes the registry item URL, and sets noopener noreferrer", () => {
    const prev = process.env.NEXT_PUBLIC_BASE_URL
    delete process.env.NEXT_PUBLIC_BASE_URL
    try {
      render(<OpenInV0Button name="glass" />)
      const link = screen.getByRole("link", { name: /open glass in v0/i })
      const expectedTarget = encodeURIComponent(`${SITE_URL}/r/glass.json`)
      expect(link.getAttribute("href")).toBe(`https://v0.dev/chat/api/open?url=${expectedTarget}`)
      expect(link.getAttribute("rel")).toBe("noopener noreferrer")
    } finally {
      if (prev !== undefined) process.env.NEXT_PUBLIC_BASE_URL = prev
    }
  })
})

describe("Glass & GlassText WebGL-unavailable fallback", () => {
  it("renders Glass and visible GlassText fallback without throwing when WebGL is unavailable", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null)

    const { container: glassContainer } = render(
      <Glass>
        <span>Inside lens</span>
      </Glass>
    )
    expect(glassContainer.querySelector("[data-slot='glass']")?.getAttribute("data-glass-fallback")).toBe("true")
    expect(screen.getByText("Inside lens")).toBeTruthy()

    const { container: textContainer } = render(<GlassText>FALLBACK</GlassText>)
    const textRoot = textContainer.querySelector("[data-glass-text]")
    expect(textRoot?.getAttribute("data-glass-fallback")).toBe("true")
    // Visible text is rendered once without duplicate sr-only node when in fallback mode
    expect(screen.getAllByText("FALLBACK")).toHaveLength(1)
  })
})

describe("cropBackdropFromScene", () => {
  it("returns null safely when no scene container or loaded image exists", () => {
    const el = document.createElement("div")
    document.body.appendChild(el)
    expect(cropBackdropFromScene(el, 100, 100)).toBeNull()

    const host = document.createElement("div")
    host.setAttribute("data-glass-over-scene", "")
    const img = document.createElement("img")
    img.setAttribute("data-glass-scene", "")
    host.appendChild(img)
    host.appendChild(el)
    document.body.appendChild(host)
    // naturalWidth === 0 in jsdom -> returns null cleanly
    expect(cropBackdropFromScene(el, 100, 100)).toBeNull()
    host.remove()
  })
})

describe("RegistryShowcase", () => {
  it("renders all 19 free registry items and combined primitive command with zero WebGL canvas elements", () => {
    const { container } = render(<RegistryShowcase />)

    expect(REGISTRY_ITEMS).toHaveLength(19)
    expect(screen.getByText(ALL_PRIMITIVES_INSTALL_CMD)).toBeTruthy()
    for (const item of REGISTRY_ITEMS) {
      expect(screen.getByText(item.installCommand)).toBeTruthy()
    }

    expect(container.querySelectorAll("canvas")).toHaveLength(0)
  })
})

describe("DocsWave4Showcase", () => {
  it("renders interactive Wave 4 controls and install commands with <=2 WebGL surfaces closed", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null)
    const { container } = render(<DocsWave4Showcase />)

    expect(screen.getByRole("combobox", { name: "Refractive material preset" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Open GlassPopover" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Hover or focus tooltip" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Launch GlassFormDrawer" })).toBeTruthy()

    for (const name of [
      "glass-popover",
      "glass-select",
      "glass-tooltip",
      "glass-form-drawer",
    ] as const) {
      expect(screen.getByText(`npx shadcn@latest add ${SITE_URL}/r/${name}.json`)).toBeTruthy()
      expect(screen.getByText(`npx shadcn@latest add @twelveux/${name}`)).toBeTruthy()
    }

    // Closed budget: strictly 2 Glass instances (GlassSelectTrigger + GlassFormDrawer trigger)
    expect(container.querySelectorAll("[data-slot='glass']:not([data-staged='true'])")).toHaveLength(2)

    // Popover opens and closes cleanly
    fireEvent.click(screen.getByRole("button", { name: "Open GlassPopover" }))
    expect(screen.getByText("Anchored surface density")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Close popover" }))
    expect(screen.queryByText("Anchored surface density")).toBeNull()
  })
})

describe("DocsWave5Showcase & DocsThemePreviewShell", () => {
  it("renders Wave 5 blocks, exact install commands, and <=3 closed Glass surfaces", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null)
    const { container } = render(<DocsWave5Showcase />)

    expect(screen.getByRole("button", { name: /launch command palette/i })).toBeTruthy()
    expect(screen.getByRole("tablist", { name: "Settings sections" })).toBeTruthy()

    for (const name of ["glass-command-palette", "glass-settings-shell"] as const) {
      expect(screen.getByText(`npx shadcn@latest add ${SITE_URL}/r/${name}.json`)).toBeTruthy()
      expect(screen.getByText(`npx shadcn@latest add @twelveux/${name}`)).toBeTruthy()
    }

    // Closed Wave 5 WebGL budget: strictly 3 non-staged Glass surfaces (GlassTabsList + GlassCard + Save GlassButton)
    expect(container.querySelectorAll("[data-slot='glass']:not([data-staged='true'])")).toHaveLength(3)
  })

  it("toggles scoped Catppuccin Mocha/Latte preview without mutating documentElement and stays <=8 closed Glass surfaces across all showcases", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null)
    document.documentElement.className = "dark"
    const { container } = render(<DocsThemePreviewShell />)

    const shell = container.querySelector("[data-docs-preview-theme]")
    expect(shell?.getAttribute("data-docs-preview-theme")).toBe("dark")
    expect(shell?.className).toContain("docs-theme-dark")

    // Total closed WebGL budget across Wave 5 (3) + Wave 4 (2) + Wave 3 (3) <= 8
    expect(container.querySelectorAll("[data-slot='glass']:not([data-staged='true'])")).toHaveLength(8)

    const mochaBtn = screen.getByRole("button", { name: /mocha \(dark\)/i })
    const latteBtn = screen.getByRole("button", { name: /latte \(light\)/i })
    expect(mochaBtn.getAttribute("aria-pressed")).toBe("true")
    expect(latteBtn.getAttribute("aria-pressed")).toBe("false")
    expect(mochaBtn.className).toContain("min-h-11")
    expect(latteBtn.className).toContain("min-h-11")

    fireEvent.click(latteBtn)
    expect(shell?.getAttribute("data-docs-preview-theme")).toBe("light")
    expect(shell?.className).toContain("docs-theme-light")
    expect(latteBtn.getAttribute("aria-pressed")).toBe("true")
    expect(mochaBtn.getAttribute("aria-pressed")).toBe("false")
    expect(document.documentElement.className).toBe("dark")
    expect(screen.getByText(/switched docs preview surface to catppuccin latte light theme/i)).toBeTruthy()

    // Command palette can switch back to Catppuccin Mocha live
    fireEvent.click(screen.getByRole("button", { name: /launch command palette/i }))
    fireEvent.click(screen.getByRole("option", { name: /preview catppuccin mocha/i }))
    expect(shell?.getAttribute("data-docs-preview-theme")).toBe("dark")
  })
})
