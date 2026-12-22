import { dialogueBlip } from '../engine/audio.ts'
import type { Input } from '../engine/input'
import type { Renderer } from '../engine/renderer'
import type { GameObject } from '../engine/scene'

export type DialogueEntry = string | { text: string; charactersPerSecond?: number }

type Glyph = { char: string; column: number; row: number; pause: number }
type Page = { glyphs: Glyph[]; speed: number }
// Frames a finished page stays up before holding C moves past it.
const fastForwardDwell = 6
const bubble = { x: 424, y: 48, width: 204, height: 100 }

function drawBubble(ctx: Renderer) {
  const { x, y, width, height } = bubble
  const insets = [12, 8, 6, 4, 2, 2]
  ctx.fill(x, y + 12, width, height - 24, 'white')
  insets.forEach((inset, i) => {
    ctx.fill(x + inset, y + i * 2, width - 2 * inset, 2, 'white')
    ctx.fill(x + inset, y + height - 2 - i * 2, width - 2 * inset, 2, 'white')
  })
  for (let i = 0; i < 6; i++) {
    ctx.fill(x - 18 + i * 3, y + 32 - i * 2, 3, 2 + i * 4, 'white')
  }
}

function layout(entry: DialogueEntry, columns: number, rows: number): Page[] {
  const { text, charactersPerSecond = 15 } = typeof entry === 'string' ? { text: entry } : entry
  const speed = Math.max(1, Math.min(30, charactersPerSecond))
  let glyphs: Glyph[] = []
  const pages = [{ glyphs, speed }]
  let column = 0
  let row = 0
  let pause = 0

  function newline() {
    column = 0
    if (++row === rows) {
      row = 0
      glyphs = []
      pages.push({ glyphs, speed })
    }
  }

  // Keep pauses attached to the next character, even across a line break.
  const normalized = text.replace(/\r\n?/g, '\n').replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...')
  for (const token of normalized.match(/\n|[^\s]+/g) ?? []) {
    if (token === '\n') {
      newline()
      continue
    }

    const word = []
    for (const [char, delay] of token.matchAll(/\[pause=(\d+)\]|./gu)) {
      if (delay !== undefined) {
        pause += Number(delay)
      } else {
        word.push({ char, pause })
        pause = 0
      }
    }
    if (!word.length) continue
    if (column && column + 1 + word.length > columns) newline()
    if (column) glyphs.push({ char: ' ', column: column++, row, pause: 0 })

    for (const letter of word) {
      if (column === columns) newline()
      glyphs.push({ ...letter, column: column++, row })
    }
  }
  return pages.filter(page => page.glyphs.length)
}

export class DialogueBox implements GameObject {
  private input: Input
  private pages: Page[]
  readonly speech: boolean
  private compact: boolean
  private index = 0
  private visible = 0
  private elapsed = 0
  private idle = 0

  constructor(input: Input, entries: readonly DialogueEntry[], style: 'battle' | 'speech' | 'stats' = 'battle') {
    this.input = input
    this.speech = style === 'speech'
    this.compact = style === 'stats'
    this.pages = entries.flatMap(entry => this.speech ? layout(entry, 23, 5) : layout(entry, 33, this.compact ? 4 : 3))
  }

  create() {
    this.show(0)
  }

  private show(index: number) {
    this.index = index
    this.elapsed = 0
    this.idle = 0
    const glyphs = this.pages[index]?.glyphs
    this.visible = glyphs?.[0].char === '*' && glyphs[1]?.char === ' ' ? 2 : 0
  }

  finishPage() {
    this.visible = this.pages[this.index]?.glyphs.length ?? 0
  }

  get complete() {
    return this.index === this.pages.length - 1 && this.visible === this.pages[this.index].glyphs.length
  }

  get firstPage() {
    return this.index === 0
  }

  get typing() {
    return this.visible < (this.pages[this.index]?.glyphs.length ?? 0)
  }

  private get fastForwarding() {
    return this.input.held('c') || this.input.pressed('c')
  }

  get advancing() {
    if (this.typing) return false
    return this.input.pressed('z') || this.input.pressed('Enter') ||
      (this.fastForwarding && this.idle >= fastForwardDwell)
  }

  get backing() {
    return (!this.typing && this.input.pressed('x')) || this.input.pressed('Escape')
  }

  step() {
    const page = this.pages[this.index]
    if (!page) return

    if (!this.firstPage && this.backing) {
      this.show(this.index - 1)
      this.finishPage()
      return
    }

    if (!this.typing) {
      this.idle = this.fastForwarding ? this.idle + 1 : 0
      if (this.advancing && this.index + 1 < this.pages.length) this.show(this.index + 1)
      return
    }

    if (this.input.pressed('x')) {
      this.finishPage()
      return
    }

    this.elapsed += (1000 / 30) * (this.fastForwarding ? 4 : 1)
    let audible = false
    while (this.visible < page.glyphs.length) {
      const glyph = page.glyphs[this.visible]
      const delay = 1000 / page.speed + glyph.pause
      if (this.elapsed + 1e-8 < delay) break
      this.elapsed -= delay
      this.visible++
      audible ||= glyph.char !== ' '
    }
    // Multiple characters may appear in one frame at high speed.
    if (audible) dialogueBlip()
  }

  draw(ctx: Renderer) {
    if (this.speech) drawBubble(ctx)
    else ctx.rect(32, 250, 575, 140, '#fffeff', 5)
    const page = this.pages[this.index]
    if (!page) return
    for (let i = 0; i < this.visible; i++) {
      const { char, column, row } = page.glyphs[i]
      if (this.speech) ctx.text(bubble.x + 10 + 8 * column, bubble.y + 12 + 16 * row, char, 1, 'black')
      else if (this.compact) ctx.text(52 + 16 * column, 266 + 28 * row, char)
      else ctx.text(52 + 16 * column, 276 + 32 * row, char)
    }
    if (this.visible === page.glyphs.length && this.index + 1 < this.pages.length) {
      if (this.speech) ctx.text(bubble.x + 184, bubble.y + 86, '>', 1, 'black')
      else ctx.text(588, 366, '>', 1)
    }
  }
}
