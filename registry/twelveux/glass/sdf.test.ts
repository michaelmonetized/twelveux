import { describe, expect, it } from "vitest"
import { writeAlphaSdf, writeShapeSdf } from "./sdf"

function sample(data: Float32Array, width: number, x: number, y: number) {
  const i = (y * width + x) * 4
  return { d: data[i], gx: data[i + 1], gy: data[i + 2] }
}

describe("writeShapeSdf", () => {
  it("marks the center of a circle as inside and a corner as outside", () => {
    const width = 64
    const height = 64
    const data = new Float32Array(width * height * 4)
    writeShapeSdf(data, width, height, { tl: 32, tr: 32, br: 32, bl: 32 })

    const center = sample(data, width, 32, 32)
    const corner = sample(data, width, 0, 0)

    expect(center.d).toBeGreaterThan(20)
    expect(corner.d).toBeLessThan(0)
  })

  it("points the gradient toward increasing distance (inward on a circle)", () => {
    const width = 64
    const height = 64
    const data = new Float32Array(width * height * 4)
    writeShapeSdf(data, width, height, { tl: 32, tr: 32, br: 32, bl: 32 })

    const right = sample(data, width, 56, 32)
    expect(right.d).toBeGreaterThan(0)
    expect(right.gx).toBeLessThan(0)
    expect(Math.abs(right.gy)).toBeLessThan(0.2)
  })

  it("uses a rounded-rect field when the radius is smaller than a half-edge", () => {
    const width = 80
    const height = 40
    const data = new Float32Array(width * height * 4)
    writeShapeSdf(data, width, height, { tl: 8, tr: 8, br: 8, bl: 8 })

    const center = sample(data, width, 40, 20)
    const midEdge = sample(data, width, 40, 0)
    const farCorner = sample(data, width, 0, 0)

    expect(center.d).toBeGreaterThan(8)
    expect(midEdge.d).toBeLessThan(1)
    expect(farCorner.d).toBeLessThan(0)
    expect(farCorner.d).toBeLessThan(midEdge.d)
  })
})

describe("writeAlphaSdf", () => {
  it("treats opaque glyph pixels as inside and empty pixels as outside", () => {
    const width = 48
    const height = 48
    const pixels = new Uint8ClampedArray(width * height * 4)
    const cx = 24
    const cy = 24
    const radius = 12
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const inside = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < radius
        pixels[(y * width + x) * 4 + 3] = inside ? 255 : 0
      }
    }

    const data = new Float32Array(width * height * 4)
    writeAlphaSdf(data, width, height, pixels)

    const center = sample(data, width, 24, 24)
    const corner = sample(data, width, 0, 0)
    const right = sample(data, width, 34, 24)

    expect(center.d).toBeGreaterThan(6)
    expect(corner.d).toBeLessThan(0)
    expect(right.d).toBeGreaterThan(0)
    expect(right.gx).toBeLessThan(0)
  })
})
