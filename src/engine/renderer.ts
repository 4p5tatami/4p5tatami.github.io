import { MaskCache } from './masks'
import { drawText } from './font'

export class Renderer {
  private ctx: CanvasRenderingContext2D
  private masks = new MaskCache()

  constructor(canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d', { alpha: false })!
    this.ctx.imageSmoothingEnabled = false
  }

  clear() {
    this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height)
  }

  rect(x: number, y: number, w: number, h: number, color: string, border = 4) {
    const ctx = this.ctx
    ctx.strokeStyle = color
    ctx.lineWidth = border
    ctx.strokeRect(x + border / 2, y + border / 2, w - border, h - border)
  }

  text(x: number, y: number, value: string, scale = 2, color: 'white' | 'black' = 'white') {
    drawText(this.ctx, x, y, value, scale, color)
  }

  sprite(sheet: HTMLImageElement, frameIndex: number, frameWidth: number, x: number, y: number, scale = 1) {
    const height = sheet.naturalHeight
    this.ctx.drawImage(sheet, frameIndex * frameWidth, 0, frameWidth, height,
      x, y, frameWidth * scale, height * scale)
  }

  page(image: HTMLImageElement, x: number, y: number, width: number, height: number) {
    this.ctx.save()
    this.ctx.imageSmoothingEnabled = true
    this.ctx.imageSmoothingQuality = 'high'
    this.ctx.drawImage(image, x, y, width, height)
    this.ctx.restore()
  }

  bitmap(mask: readonly [number, string], x: number, y: number, color: string, scale = 1) {
    const ctx = this.ctx
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(scale, scale)
    ctx.fillStyle = color
    ctx.fill(this.masks.path(mask))
    ctx.restore()
  }

  fill(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color
    this.ctx.fillRect(x, y, w, h)
  }
}
