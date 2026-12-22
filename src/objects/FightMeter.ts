import type { Input } from '../engine/input'
import type { Renderer } from '../engine/renderer'
import type { GameObject } from '../engine/scene'
import { Slash } from './Slash.ts'

const sweepFrames = 50
const missFrame = 24
const collapseFrame = 56
const collapseDuration = 12

export class FightMeter implements GameObject {
  private input: Input
  private travel = 0
  private stopped = -1
  private slash = new Slash()

  constructor(input: Input) {
    this.input = input
  }

  create() {
    this.travel = 0
    this.stopped = -1
  }

  get aiming() {
    return this.stopped < 0
  }

  get finished() {
    return this.stopped >= collapseFrame + collapseDuration
  }

  step() {
    if (this.aiming) {
      if (this.input.pressed('z') || this.input.pressed('Enter')) {
        this.stopped = 0
      } else if (this.travel === sweepFrames) {
        // Letting the cursor pass the target misses without swinging.
        this.stopped = missFrame
      } else {
        this.travel++
      }
      return
    }

    this.stopped++
    if (this.stopped === 5) this.slash.create()
    else if (this.stopped > 5) this.slash.step()
  }

  draw(ctx: Renderer) {
    ctx.rect(32, 250, 575, 140, '#fffeff', 5)
    const scale = Math.min(1, (collapseFrame + collapseDuration - this.stopped) / collapseDuration)
    this.drawTarget(ctx, scale)

    if (this.stopped < collapseFrame) {
      const x = 48 + Math.round(544 * this.travel / sweepFrames)
      const flash = !this.aiming && Math.floor(this.stopped / 3) % 2 === 1
      ctx.fill(x - 7, 257, 14, 126, flash ? 'white' : 'black')
      ctx.fill(x - 4, 260, 8, 120, flash ? 'black' : 'white')
    }
    if (this.stopped >= 5 && this.stopped < missFrame) this.slash.draw(ctx)
    if (this.stopped >= missFrame) {
      const t = Math.min(1, (this.stopped - missFrame) / 12)
      const y = 24 - Math.round(20 * Math.sin(Math.PI * t))
      for (const dx of [-3, 0, 3]) {
        for (const dy of [-3, 0, 3]) {
          if (dx || dy) ctx.text(272 + dx, y + dy, 'MISS', 3, 'black')
        }
      }
      ctx.text(272, y, 'MISS', 3)
    }
  }

  private drawTarget(ctx: Renderer, scale: number) {
    // Draw the two halves in mirrored coordinates relative to the center.
    const yellow = '#c6d421'
    const red = '#fa3430'
    for (const side of [-1, 1]) {
      const bar = (x: number, y: number, w: number, h: number, color: string) => {
        const left = Math.round((side === 1 ? x : -x - w) * scale)
        ctx.fill(320 + left, 320 + y, Math.max(1, Math.round(w * scale)), h, color)
      }

      for (let x = 0; x < 268; x += 4) {
        const y = 2 * Math.round(23 * Math.sqrt(1 - (x / 268) ** 2))
        bar(x, -y, 4, 2, yellow)
        bar(x, y - 2, 4, 2, yellow)
      }
      bar(254, -12, 6, 24, yellow)
      bar(258, -8, 10, 16, yellow)
      bar(202, -24, 10, 48, red)
      bar(92, -40, 10, 80, '#ffeb30')
      bar(0, -56, 8, 10, yellow)
      bar(0, 46, 8, 10, yellow)
      bar(8, -46, 20, 92, yellow)
      for (let y = -40; y < 40; y += 8) {
        bar(8, y, 10, 8, Math.abs(y + 4) < 20 ? '#008840' : '#54ba26')
        bar(18, y, 10, 2, '#a3c71a')
      }
      for (const x of [40, 68, 120, 148, 176]) {
        const color = x < 100 ? yellow : '#b52636'
        for (const y of [-20, 0, 20]) bar(x, y - 1, 10, 2, color)
        if (x < 100) {
          bar(x, -12, 10, 2, color)
          bar(x, 10, 10, 2, color)
        }
      }
    }
    if (scale < 1) ctx.fill(38, 256, 563, 128, `rgba(0,0,0,${1 - scale})`)
  }
}
