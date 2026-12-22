import type { Renderer } from '../engine/renderer'
import type { GameObject } from '../engine/scene'

const portrait = new Image()
portrait.src = new URL('../assets/ujan.png', import.meta.url).href

// Hold the resting poses a little longer between gusts.
const durations = [12, 5, 4, 3, 4, 4, 4, 5, 5, 6]

export class Ujan implements GameObject {
  private frameIndex = 0
  private ticks = 0

  create() {
    this.frameIndex = 0
    this.ticks = 0
  }

  step() {
    if (++this.ticks >= durations[this.frameIndex]) {
      this.frameIndex = (this.frameIndex + 1) % durations.length
      this.ticks = 0
    }
  }

  draw(ctx: Renderer) {
    if (portrait.naturalWidth) ctx.sprite(portrait, this.frameIndex, 74, 230, 14, 2.5)
  }
}
