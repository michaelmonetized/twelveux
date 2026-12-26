export type CornerRadii = {
  tl: number
  tr: number
  br: number
  bl: number
}

function clampRadii(width: number, height: number, radii: CornerRadii): CornerRadii {
  const hx = width * 0.5
  const hy = height * 0.5
  const cap = Math.min(hx, hy)
  return {
    tl: Math.min(Math.max(radii.tl, 0), cap),
    tr: Math.min(Math.max(radii.tr, 0), cap),
    br: Math.min(Math.max(radii.br, 0), cap),
    bl: Math.min(Math.max(radii.bl, 0), cap),
  }
}

const EDT_INF = 1e12

function edt1d(f: Float64Array, n: number) {
  const d = new Float64Array(n)
  const v = new Int32Array(n)
  const z = new Float64Array(n + 1)
  let k = 0
  v[0] = 0
  z[0] = Number.NEGATIVE_INFINITY
  z[1] = Number.POSITIVE_INFINITY

  for (let q = 1; q < n; q++) {
    let s = 0
    k += 1
    do {
      k -= 1
      const r = v[k]
      s = (f[q] - f[r] + q * q - r * r) / (2 * (q - r))
    } while (s <= z[k])
    k += 1
    v[k] = q
    z[k] = s
    z[k + 1] = Number.POSITIVE_INFINITY
  }

  k = 0
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k += 1
    const r = v[k]
    d[q] = (q - r) * (q - r) + f[r]
  }
  return d
}

function edt2d(grid: Float64Array, width: number, height: number) {
  const column = new Float64Array(height)
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) column[y] = grid[y * width + x]
    const dt = edt1d(column, height)
    for (let y = 0; y < height; y++) grid[y * width + x] = dt[y]
  }

  const row = new Float64Array(width)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) row[x] = grid[y * width + x]
    const dt = edt1d(row, width)
    for (let x = 0; x < width; x++) grid[y * width + x] = dt[x]
  }
}

function alphaAt(
  pixels: ArrayLike<number>,
  width: number,
  height: number,
  x: number,
  y: number,
  rgba: boolean
) {
  const srcY = height - 1 - y
  if (rgba) return pixels[(srcY * width + x) * 4 + 3] ?? 0
  return pixels[srcY * width + x] ?? 0
}

export function writeAlphaSdf(
  out: Float32Array,
  width: number,
  height: number,
  pixels: ArrayLike<number>,
  threshold = 128
) {
  const rgba = pixels.length === width * height * 4
  const inside = new Float64Array(width * height)
  const outside = new Float64Array(width * height)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const filled = alphaAt(pixels, width, height, x, y, rgba) >= threshold
      const i = y * width + x
      inside[i] = filled ? 0 : EDT_INF
      outside[i] = filled ? EDT_INF : 0
    }
  }

  edt2d(inside, width, height)
  edt2d(outside, width, height)

  const fieldAt = (x: number, y: number) => {
    const cx = Math.min(Math.max(x, 0), width - 1)
    const cy = Math.min(Math.max(y, 0), height - 1)
    const i = cy * width + cx
    return Math.sqrt(outside[i]) - Math.sqrt(inside[i])
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const d = fieldAt(x, y)
      const gx = fieldAt(x + 1, y) - fieldAt(x - 1, y)
      const gy = fieldAt(x, y + 1) - fieldAt(x, y - 1)
      const len = Math.hypot(gx, gy) || 1
      const i = (y * width + x) * 4
      out[i] = d
      out[i + 1] = gx / len
      out[i + 2] = gy / len
      out[i + 3] = 1
    }
  }
}

export function writeShapeSdf(
  out: Float32Array,
  width: number,
  height: number,
  radii: CornerRadii
) {
  const { tl, tr, br, bl } = clampRadii(width, height, radii)
  const hx = width * 0.5
  const hy = height * 0.5
  const invSqrt2 = Math.SQRT1_2
  let i = 0

  for (let y = 0; y < height; y++) {
    const dy = y + 0.5 - hy
    const pyPos = dy > 0
    const ay = dy < 0 ? -dy : dy
    const sy = dy >= 0 ? 1 : -1
    const rLeft = pyPos ? tl : bl
    const rRight = pyPos ? tr : br

    for (let x = 0; x < width; x++) {
      const dx = x + 0.5 - hx
      const ax = dx < 0 ? -dx : dx
      const sx = dx >= 0 ? 1 : -1
      const r = dx > 0 ? rRight : rLeft
      const qx = ax - hx + r
      const qy = ay - hy + r

      let d: number
      let gx: number
      let gy: number

      if (qx > 0 && qy > 0) {
        const m = Math.sqrt(qx * qx + qy * qy)
        const invM = 1 / m
        d = r - m
        gx = -qx * invM * sx
        gy = -qy * invM * sy
      } else if (qx > qy) {
        d = r - qx
        gx = -sx
        gy = 0
      } else if (qy > qx) {
        d = r - qy
        gx = 0
        gy = -sy
      } else {
        d = r - qx
        gx = -sx * invSqrt2
        gy = -sy * invSqrt2
      }

      out[i] = d
      out[i + 1] = gx
      out[i + 2] = gy
      out[i + 3] = 1
      i += 4
    }
  }
}
