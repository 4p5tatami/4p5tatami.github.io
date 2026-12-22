import { masks } from '../assets/battle.ts'
import { menuMove } from '../engine/audio.ts'
import type { Input } from '../engine/input'
import type { Renderer } from '../engine/renderer'
import type { GameObject } from '../engine/scene'

const white = '#fffeff'
const buttons = [
  { action: 'fight', x: 32, label: masks.fight, labelX: 63, icon: masks.sword, iconX: 40, iconY: 446 },
  { action: 'act', x: 185, label: masks.act, labelX: 219, icon: masks.sound, iconX: 197, iconY: 440 },
  { action: 'item', x: 345, label: masks.item, labelX: 375, icon: masks.bag, iconX: 354, iconY: 440 },
  { action: 'mercy', x: 500, label: masks.mercy, labelX: 529, icon: masks.cross, iconX: 509, iconY: 440 },
] as const

export class BattleMenu implements GameObject {
  private input: Input
  private selected = 0

  get action() {
    return buttons[this.selected].action
  }

  constructor(input: Input) {
    this.input = input
  }

  create() {
    this.selected = 0
  }

  step() {
    const move = Number(this.input.pressed('ArrowRight')) - Number(this.input.pressed('ArrowLeft'))
    const next = (this.selected + move + buttons.length) % buttons.length
    if (next !== this.selected) {
      this.selected = next
      menuMove()
    }
  }

  draw(ctx: Renderer, active = true, inAct = false) {
    ctx.bitmap(masks.level, 120, 403, white)
    ctx.bitmap(masks.hp, 244, 405, white)
    ctx.fill(275, 400, 25, 21, '#fbff29')
    ctx.bitmap(masks.health, 314, 403, white)

    buttons.forEach(({ x, label, labelX, icon, iconX, iconY }, i) => {
      const selected = active && i === this.selected
      const color = selected || (inAct && i === this.selected) ? '#fbff4b' : '#f67c33'
      ctx.rect(x, 432, 110, 42, color, 2)
      ctx.bitmap(label, labelX, 440, color)
      if (selected) ctx.bitmap(masks.heart, x + 8, 446, '#f4001c')
      else ctx.bitmap(icon, iconX, iconY, color)
    })
  }
}
