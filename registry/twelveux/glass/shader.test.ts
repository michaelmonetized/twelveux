import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { GLASS_FRAGMENT_SHADER } from "./shader"

const official = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "glass.glsl"),
  "utf8"
)

describe("GLASS_FRAGMENT_SHADER", () => {
  it("is the official pen.dev glass.glsl", () => {
    expect(GLASS_FRAGMENT_SHADER).toBe(official)
  })

  it("samples backdrop and sdf the way Pencil binds them", () => {
    expect(official).toContain("/**  @backdrop */")
    expect(official).toContain("/** @sdf */")
    expect(official).toContain("uniform sampler2D u_backdrop")
    expect(official).toContain("uniform sampler2D u_sdf")
    expect(official).toContain("uniform vec2 u_mouse")
  })
})
