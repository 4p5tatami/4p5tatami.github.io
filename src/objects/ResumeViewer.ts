import { masks } from '../assets/battle.ts'
import { menuMove } from '../engine/audio.ts'
import type { Renderer } from '../engine/renderer'
import type { Input } from '../engine/input'

// PDF link bounds in the 918 x 1188 coordinate space from pdftohtml -xml.
// The page is rendered by pdftocairo at twice that resolution.
const links: [number, number, number, string][] = [
  [310, 468, 138, 'mailto:ujan49@hotmail.com'],
  [481, 559, 138, 'https://www.linkedin.com/in/4p5tatami/'],
  [571, 668, 138, 'https://codeforces.com/profile/4.5Tatami'],
  [681, 752, 138, 'https://github.com/4p5tatami'],
  [64, 331, 629, 'https://github.com/4p5tatami/Competitive-Programming-Verified'],
  [64, 129, 706, 'https://github.com/4p5tatami/cadence'],
  [64, 623, 888, 'https://bapsoj.org/contests/icpc-asia-dhaka-regional-contest-2024-onsite-round/standings'],
  [64, 451, 909, 'https://codeforces.com/profile/4.5Tatami'],
  [64, 473, 930, 'https://bapsoj.org/contests/miaki-presents-kuet-iupc-onsite-2025/standings'],
  [64, 538, 951, 'https://toph.co/c/inter-university-buet-cse-fest-2024/standings'],
  [64, 457, 972, 'https://bapsoj.org/contests/uiu-inter-university-programming-contest-2025/standings'],
]

const width = 918
const height = 1188
const inset = 16
const frameWidth = width + 2 * inset
const frameHeight = height + 2 * inset
const viewHeight = frameHeight + 44
const radius = 16

function linkAt(x: number, y: number) {
  return links.find(([left, right, center]) =>
    x >= left && x <= right && Math.abs(y - center) <= 10)
}

export class ResumeViewer {
  private canvas: HTMLCanvasElement
  private page = new Image()
  private x = width / 2
  private y = height / 2

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    // One logical unit per PDF annotation coordinate, two pixels per unit.
    canvas.width = frameWidth * 2
    canvas.height = viewHeight * 2
    canvas.classList.add('resume')
    const ctx = canvas.getContext('2d')!
    ctx.scale(2, 2)
    ctx.imageSmoothingEnabled = false
    this.page.src = 'resume.png'
  }

  close() {
    this.canvas.classList.remove('resume')
    this.canvas.width = 640
    this.canvas.height = 480
    this.canvas.getContext('2d')!.imageSmoothingEnabled = false
  }

  private moveTo(x: number, y: number) {
    const previous = linkAt(this.x, this.y)
    this.x = Math.min(width - radius, Math.max(radius, x))
    this.y = Math.min(height - radius, Math.max(radius, y))
    const current = linkAt(this.x, this.y)
    if (current && current !== previous) menuMove()
  }

  private open(url: string) {
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  step(input: Input) {
    // Confirm the position the player saw, even if an arrow is still held.
    if (input.pressed('z') || input.pressed('Enter')) {
      const link = linkAt(this.x, this.y)
      if (link) this.open(link[3])
    }
    const down = (key: string) => Number(input.held(key) || input.pressed(key))
    const dx = down('ArrowRight') - down('ArrowLeft')
    const dy = down('ArrowDown') - down('ArrowUp')
    if (dx || dy) {
      const speed = 10 / Math.hypot(dx, dy)
      this.moveTo(this.x + dx * speed, this.y + dy * speed)
    }
  }

  draw(ctx: Renderer) {
    ctx.rect(0, 0, frameWidth, frameHeight, 'white', 6)
    if (this.page.naturalWidth) {
      ctx.page(this.page, inset, inset, width, height)
      const link = linkAt(this.x, this.y)
      if (link) {
        const [left, right, center] = link
        ctx.fill(inset + left, inset + center - 10, right - left, 20, 'rgba(255, 210, 0, 0.5)')
      }
      ctx.bitmap(masks.heart, inset + Math.round(this.x) - radius,
        inset + Math.round(this.y) - radius, '#f4001c', 2)
    } else {
      ctx.text(300, 594, this.page.complete ? 'Resume unavailable' : 'Loading...')
    }
    ctx.text(4, frameHeight + 12, 'Arrows  Move')
    ctx.text(350, frameHeight + 12, 'Z/Enter  Open')
    ctx.text(764, frameHeight + 12, 'X/Esc  Back')
  }
}
