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

function edt1d(
  f: Float64Array,
  d: Float64Array,
  v: Int32Array,
  z: Float64Array,
  n: number
) {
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
    const diff = q - r
    d[q] = diff * diff + f[r]
  }
}

function edt2d(
  grid: Float64Array,
  width: number,
  height: number,
  f: Float64Array,
  d: Float64Array,
  v: Int32Array,
  z: Float64Array
) {
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) f[y] = grid[y * width + x]
    edt1d(f, d, v, z, height)
    for (let y = 0; y < height; y++) grid[y * width + x] = d[y]
  }

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width
    for (let x = 0; x < width; x++) f[x] = grid[rowOffset + x]
    edt1d(f, d, v, z, width)
    for (let x = 0; x < width; x++) grid[rowOffset + x] = d[x]
  }
}

export function writeAlphaSdf(
  out: Float32Array,
  width: number,
  height: number,
  pixels: ArrayLike<number>,
  threshold = 128
) {
  const total = width * height
  const rgba = pixels.length === total * 4
  const inside = new Float64Array(total)
  const outside = new Float64Array(total)

  for (let y = 0; y < height; y++) {
    const dstRow = y * width
    const srcRow = (height - 1 - y) * width
    if (rgba) {
      for (let x = 0; x < width; x++) {
        const filled = (pixels[(srcRow + x) * 4 + 3] ?? 0) >= threshold
        const i = dstRow + x
        inside[i] = filled ? 0 : EDT_INF
        outside[i] = filled ? EDT_INF : 0
      }
    } else {
      for (let x = 0; x < width; x++) {
        const filled = (pixels[srcRow + x] ?? 0) >= threshold
        const i = dstRow + x
        inside[i] = filled ? 0 : EDT_INF
        outside[i] = filled ? EDT_INF : 0
      }
    }
  }

  const maxDim = Math.max(width, height)
  const f = new Float64Array(maxDim)
  const dBuf = new Float64Array(maxDim)
  const v = new Int32Array(maxDim)
  const z = new Float64Array(maxDim + 1)

  edt2d(inside, width, height, f, dBuf, v, z)
  edt2d(outside, width, height, f, dBuf, v, z)

  // Compute signed distance once per pixel in-place into `outside`.
  for (let i = 0; i < total; i++) {
    const outSq = outside[i]
    outside[i] = outSq > 0 ? Math.sqrt(outSq) : -Math.sqrt(inside[i])
  }

  const maxX = width - 1
  const maxY = height - 1
  let outIdx = 0

  for (let y = 0; y < height; y++) {
    const row = y * width
    const rowPrev = (y > 0 ? y - 1 : 0) * width
    const rowNext = (y < maxY ? y + 1 : maxY) * width

    for (let x = 0; x < width; x++) {
      const xm = x > 0 ? x - 1 : 0
      const xp = x < maxX ? x + 1 : maxX
      const dist = outside[row + x]
      const gx = outside[row + xp] - outside[row + xm]
      const gy = outside[rowNext + x] - outside[rowPrev + x]
      const len = Math.sqrt(gx * gx + gy * gy) || 1
      const invLen = 1 / len
      out[outIdx] = dist
      out[outIdx + 1] = gx * invLen
      out[outIdx + 2] = gy * invLen
      out[outIdx + 3] = 1
      outIdx += 4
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
