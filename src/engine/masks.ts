type Mask = readonly [width: number, rows: string]

// Decode once so the same glyph can be drawn in either menu color.
export class MaskCache {
  private paths = new Map<Mask, Path2D>()

  path(mask: Mask) {
    const cached = this.paths.get(mask)
    if (cached) return cached

    const [width, rows] = mask
    const stride = Math.ceil(width / 4)
    const path = new Path2D()
    for (let offset = 0; offset < rows.length; offset += stride) {
      const row = rows.slice(offset, offset + stride)
      const bits = Array.from(row, digit => parseInt(digit, 16).toString(2).padStart(4, '0'))
        .join('').slice(-width)
      for (const run of bits.matchAll(/1+/g)) {
        path.rect(run.index, offset / stride, run[0].length, 1)
      }
    }
    this.paths.set(mask, path)
    return path
  }
}
