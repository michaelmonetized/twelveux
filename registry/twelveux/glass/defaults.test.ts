import { describe, expect, it } from "vitest"
import { GLASS_DEFAULTS, GLASS_TEXT_DEFAULTS, glassUniforms } from "./defaults"

describe("GLASS_DEFAULTS", () => {
  it("matches the pen.dev glass circle uniforms", () => {
    expect(GLASS_DEFAULTS).toEqual({
      ior: 2,
      chromatic: 0.13,
      edgeWidth: 200,
      specPower: 55.61,
      specIntensity: 0.96,
      fresnelIntensity: 1.2,
      blur: 1.2,
      split: 0.45,
      splitAngle: 130,
      falloff: 168,
    })
  })
})

describe("glassUniforms", () => {
  it("maps circle defaults onto the exact shader uniform names", () => {
    expect(glassUniforms()).toEqual({
      u_ior: 2,
      u_chromatic: 0.13,
      u_edgeWidth: 200,
      u_specPower: 55.61,
      u_specIntensity: 0.96,
      u_fresnelIntensity: 1.2,
      u_blur: 1.2,
      u_split: 0.45,
      u_splitAngle: 130,
      u_falloff: 168,
    })
  })

  it("lets a prop override a single uniform without changing the rest", () => {
    expect(glassUniforms({ ior: 1.4 }).u_ior).toBe(1.4)
    expect(glassUniforms({ ior: 1.4 }).u_blur).toBe(1.2)
  })
})

describe("GLASS_TEXT_DEFAULTS", () => {
  it("uses the dialed glyph settings", () => {
    expect(GLASS_TEXT_DEFAULTS).toEqual({
      ior: 1.42,
      chromatic: 0.155,
      edgeWidth: 42,
      specPower: 15,
      specIntensity: 0.52,
      fresnelIntensity: 0.95,
      blur: 0.85,
      split: 0.26,
      splitAngle: 145,
      falloff: 255,
    })
  })
})
