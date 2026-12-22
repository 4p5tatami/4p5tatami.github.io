const keys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'Escape', 'z', 'x', 'c'])

export class Input {
  readonly canvas: HTMLCanvasElement
  private down = new Set<string>()
  private pending = new Set<string>()

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    window.addEventListener('keydown', event => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
      if (!keys.has(key) || event.altKey || event.ctrlKey || event.metaKey) return
      event.preventDefault()
      this.down.add(key)
      if (!event.repeat) this.pending.add(key)
    })
    window.addEventListener('keyup', event => {
      this.down.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key)
    })
    window.addEventListener('blur', () => {
      this.down.clear()
      this.clear()
    })
  }

  held(key: string) {
    return this.down.has(key)
  }

  pressed(key: string) {
    return this.pending.has(key)
  }

  clear() {
    this.pending.clear()
  }
}
