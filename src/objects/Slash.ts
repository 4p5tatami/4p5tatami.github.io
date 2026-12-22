import { playSlash } from '../engine/audio.ts'
import type { Renderer } from '../engine/renderer'
import type { GameObject } from '../engine/scene'

export class Slash implements GameObject {
  private frame = 0

  create() {
    this.frame = 0
    playSlash()
  }

  step() {
    this.frame++
  }

  draw(ctx: Renderer) {
    // A narrow downward cut that widens at the midpoint and trails off.
    const head = Math.min(84, (this.frame + 1) * 14)
    const tail = Math.max(0, (this.frame - 4) * 14)
    for (let i = tail; i < head; i++) {
      const t = i / 84
      const x = 332 - 2 * Math.round(12 * t - 5 * Math.sin(Math.PI * t))
      const width = 2 * Math.ceil(5 * Math.sin(Math.PI * t))
      ctx.fill(x - width / 2, 42 + i * 2, width, 2, '#ff192a')
      if (width >= 8) ctx.fill(x, 42 + i * 2, 2, 2, '#ffb28e')
    }
  }
}
