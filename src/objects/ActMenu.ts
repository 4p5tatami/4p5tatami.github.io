import { masks } from '../assets/battle.ts'
import { projects, skillTopics } from '../content.ts'
import { menuMove } from '../engine/audio.ts'
import type { Input } from '../engine/input'
import type { Renderer } from '../engine/renderer'

const actions = ['Check', 'Resume', 'Skills', 'Achievements', 'Projects'] as const
const mercyActions = ['Spare', 'Flee'] as const
const submenus = { Skills: skillTopics, Projects: projects.topics }

export class ActMenu {
  private selections = { Act: 0, Mercy: 0, Skills: 0, Projects: 0 }
  readonly root: 'Act' | 'Mercy'
  level: keyof typeof this.selections

  constructor(root: 'Act' | 'Mercy' = 'Act') {
    this.root = root
    this.level = root
  }

  private get entries() {
    if (this.level === 'Act') return actions
    if (this.level === 'Mercy') return mercyActions
    return submenus[this.level]
  }

  private get selected() {
    return this.selections[this.level]
  }

  step(input: Input) {
    if (input.pressed('x') || input.pressed('Escape')) return 'Back'

    const horizontal = input.pressed('ArrowLeft') !== input.pressed('ArrowRight')
    const vertical = Number(input.pressed('ArrowDown')) - Number(input.pressed('ArrowUp'))
    const count = this.entries.length
    const rows = Math.ceil(count / 2)
    const row = (Math.floor(this.selected / 2) + vertical + rows) % rows
    const column = horizontal ? 1 - this.selected % 2 : this.selected % 2
    // An unpaired final option spans both columns.
    const next = Math.min(row * 2 + column, count - 1)

    if (next !== this.selected) {
      this.selections[this.level] = next
      menuMove()
    }

    if (input.pressed('z') || input.pressed('Enter')) {
      return this.entries[next]
    }
  }

  draw(ctx: Renderer) {
    ctx.rect(32, 250, 575, 140, '#fffeff', 5)
    this.entries.forEach((entry, i) => {
      const label = typeof entry === 'string' ? entry : entry.label
      const x = i % 2 === 0 ? 100 : (this.level === 'Skills' ? 336 : 356)
      const y = 276 + 32 * Math.floor(i / 2)
      if (i === this.selected) ctx.bitmap(masks.heart, x - 32, y + 2, '#f4001c')
      if (label === 'Dynamic Compensation') {
        ctx.text(x, y, '* Dynamic')
        ctx.text(x + 32, y + 32, 'Compensation')
      } else {
        ctx.text(x, y, '* ' + label)
      }
    })
  }
}
