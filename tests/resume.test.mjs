import assert from 'node:assert/strict'
import test from 'node:test'

globalThis.window = { addEventListener() {} }
globalThis.Image = class { naturalWidth = 1836 }
const { ResumeViewer } = await import('../src/objects/ResumeViewer.ts')

function viewer() {
  const canvas = {
    classList: { add() {}, remove() {} },
    addEventListener() {},
    getContext: () => ({ scale() {} }),
  }
  const box = new ResumeViewer(canvas)
  return (ticks, ...keys) => {
    const input = { held: k => keys.includes(k), pressed: k => keys.includes(k) }
    for (let i = 0; i < ticks; i++) box.step(input)
    const frame = {}
    box.draw({
      rect() {}, text() {}, page() {},
      bitmap(_, x, y) { frame.x = x; frame.y = y },
      fill() { frame.highlight = true },
    })
    return frame
  }
}

test('heart moves diagonally at the same speed and stays fully on the page', () => {
  const move = viewer()
  const center = move(0)
  const diagonal = move(10, 'ArrowRight', 'ArrowUp')
  assert.ok(Math.abs(Math.hypot(diagonal.x - center.x, diagonal.y - center.y) - 100) < 1)
  assert.deepEqual(move(200, 'ArrowRight', 'ArrowUp'), { x: 902, y: 16 })
  assert.deepEqual(move(200, 'ArrowLeft', 'ArrowDown'), { x: 16, y: 1172 })
})

test('Z activates only the link underneath the heart', () => {
  const move = viewer()
  const opened = []
  window.open = url => opened.push(url)
  move(1, 'z')
  move(20, 'ArrowLeft')
  assert.ok(move(3, 'ArrowDown').highlight)
  move(1, 'z')
  assert.ok(!move(2, 'ArrowDown').highlight)
  move(1, 'z')
  assert.deepEqual(opened, ['https://github.com/4p5tatami/Competitive-Programming-Verified'])
})

test('email uses a separate browsing context and leaves the portfolio in place', () => {
  const move = viewer()
  const calls = []
  window.open = (...args) => calls.push(args)
  move(6, 'ArrowLeft')
  move(46, 'ArrowUp')
  move(1, 'z')
  assert.deepEqual(calls, [['mailto:ujan49@hotmail.com', '_blank', 'noopener,noreferrer']])
})
