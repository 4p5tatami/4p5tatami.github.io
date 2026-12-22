import assert from 'node:assert/strict'
import test from 'node:test'

globalThis.window = { addEventListener() {} }
const { DialogueBox } = await import('../src/objects/DialogueBox.ts')

function dialogue(...entries) {
  const input = { held: key => key === input.key, pressed: key => key === input.key }
  const box = new DialogueBox(input, entries)
  box.create()
  return (ticks = 1, key) => {
    input.key = key
    for (let i = 0; i < ticks; i++) box.step()
    const lines = ['', '', '']
    box.draw({
      rect() {},
      text(x, y, char, scale) {
        if (scale === 1) return
        const row = (y - 276) / 32
        assert.ok(row >= 0 && row < 3)
        assert.equal(x, 52 + 16 * lines[row].length)
        assert.ok(x <= 564)
        lines[row] += char
      },
    })
    return lines.join('\n').trimEnd()
  }
}

test('prefix, default speed, skip, advance by key, and final page', () => {
  const step = dialogue('* Ujan hopped close!', 'Hello')
  assert.equal(step(), '*')
  assert.equal(step(), '* U')
  assert.equal(step(1, 'x'), '* Ujan hopped close!')
  assert.equal(step(1, 'z'), '')
  assert.equal(step(10), 'Hello')
  assert.equal(step(1, 'Enter'), 'Hello')
  assert.equal(step(1, 'R'), 'Hello')
})

test('speed and inline pauses use simulation time', () => {
  const step = dialogue({ text: 'A[pause=500]B', charactersPerSecond: 10 })
  assert.equal(step(2), '')
  assert.equal(step(), 'A')
  assert.equal(step(17), 'A')
  assert.equal(step(), 'AB')
})

test('wraps whole words and splits oversized words over page boundaries', () => {
  const first = 'a'.repeat(31)
  const step = dialogue(first + ' abc\n' + 'b'.repeat(34))
  assert.equal(step(1, 'x'), first + '\nabc\n' + 'b'.repeat(33))
  assert.equal(step(1, 'Enter'), '')
  assert.equal(step(2), 'b')
})

test('empty entries and common typographic punctuation', () => {
  const step = dialogue('', '  ', '“I’m here…”')
  assert.equal(step(1, 'x'), '"I\'m here..."')
})

test('Z and Enter advance, X and Escape return to a fully visible previous page', () => {
  const step = dialogue('First', 'Second')
  assert.equal(step(1, 'x'), 'First')
  assert.equal(step(1, 'x'), 'First')
  assert.equal(step(1, 'z'), '')
  assert.equal(step(2), 'S')
  assert.equal(step(1, 'Escape'), 'First')
  assert.equal(step(1, 'Enter'), '')
  assert.equal(step(1, 'x'), 'Second')
  assert.equal(step(1, 'x'), 'First')
})

test('Z and Enter let typing continue, X finishes only the current page', () => {
  const step = dialogue('First', 'Second')
  assert.equal(step(1, 'z'), '')
  assert.equal(step(1, 'Enter'), 'F')
  assert.equal(step(1, 'x'), 'First')
  assert.equal(step(1, 'z'), '')
  assert.equal(step(1, 'x'), 'Second')
})

test('C speeds up typing only while held, then moves past a finished page after a short dwell', () => {
  const step = dialogue('ABCDEFG', 'Next')
  assert.equal(step(2, 'c'), 'ABCD')
  assert.equal(step(1), 'ABCD')
  assert.equal(step(1), 'ABCDE')
  assert.equal(step(1, 'c'), 'ABCDEFG')
  assert.equal(step(5, 'c'), 'ABCDEFG')
  // Letting go restarts the dwell.
  assert.equal(step(1), 'ABCDEFG')
  assert.equal(step(5, 'c'), 'ABCDEFG')
  assert.equal(step(1, 'c'), '')
  assert.equal(step(30, 'c'), 'Next')
})
