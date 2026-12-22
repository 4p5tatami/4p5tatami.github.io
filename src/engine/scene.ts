import type { Renderer } from './renderer'

export interface GameObject {
  create(): void
  step(): void
  draw(ctx: Renderer): void
}

export class Scene implements GameObject {
  readonly objects: GameObject[] = []

  create() {
    for (const object of this.objects) object.create()
  }

  step() {
    for (const object of this.objects) object.step()
  }

  draw(ctx: Renderer) {
    for (const object of this.objects) object.draw(ctx)
  }
}
