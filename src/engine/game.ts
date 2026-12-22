import { Input } from './input'
import { Renderer } from './renderer'
import type { Scene } from './scene'

const interval = 1000 / 30

export class Game {
  readonly input: Input
  private renderer: Renderer
  private scene?: Scene

  constructor(canvas: HTMLCanvasElement) {
    this.input = new Input(canvas)
    this.renderer = new Renderer(canvas)
  }

  changeScene(scene: Scene) {
    this.scene = scene
    scene.create()
  }

  start(scene: Scene) {
    this.changeScene(scene)
    let previous = performance.now()
    let elapsed = interval

    const frame = (now: number) => {
      // Limit catch-up after the tab has been suspended.
      elapsed += Math.max(0, Math.min(now - previous, 150))
      previous = now
      if (elapsed >= interval) {
        while (elapsed >= interval) {
          this.scene!.step()
          this.input.clear()
          elapsed -= interval
        }
        this.renderer.clear()
        this.scene!.draw(this.renderer)
      }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }
}
