import assert from 'node:assert/strict'
import test from 'node:test'
import { check, achievements, projects, resumeIntro, skillsNarration, skillsIntro, skillTopics, intros, fightReplies, itemReply, mercy } from '../src/content.ts'

globalThis.Image = class { naturalWidth = 740 }
globalThis.window = { addEventListener() {} }
const { Encounter } = await import('../src/scenes/Encounter.ts')

function encounter() {
  const input = { held: key => key === input.key, pressed: key => key === input.key }
  const scene = new Encounter(input)
  scene.create()
  return (key) => {
    input.key = key
    scene.step()
    const lines = ['', '', '']
    const speech = ['', '', '', '', '']
    let selected
    let centered = false
    let width
    let marker
    let slash = false
    let miss = false
    const drawn = []
    scene.draw({
      sprite() {},
      rect(x, y, w) { if (y === 250) width = w },
      bitmap(mask, x, y) {
        if (x === 312 && y === 312) centered = true
        if ([278, 310, 342].includes(y)) selected = (y - 278) / 16 + Number(x > 200)
      },
      fill(x, y, w, h, color) {
        if (y < 250 && color === '#ff192a') slash = true
        if (w === 14 && h === 126) marker = x + 7
      },
      text(x, y, text, scale, color) {
        drawn.push(text)
        if (scale === 1 && color === 'black' && y !== 134) {
          assert.equal(scale, 1)
          assert.ok(x >= 434 && x <= 610 && y >= 60 && y <= 124)
          speech[(y - 60) / 16] += text
        }
        if (text === 'MISS') miss = true
        if (scale === undefined) {
          if (text === 'Compensation') lines[2] += ' ' + text
          else if (text.startsWith('* ')) lines[(y - 276) / 16 + Number(x > 200)] = text
          else if ((y - 266) % 28 === 0) {
            const i = (y - 266) / 28
            lines[i] = (lines[i] ?? '') + text
          } else lines[(y - 276) / 32] += text
        }
      },
    })
    if (centered) assert.equal(lines.join(''), '')
    return { text: (centered ? speech : lines).join(' ').trim(), slash, miss, marker, centered, width, selected, drawn }
  }
}

test('each intro can appear and stays selected after Back', t => {
  for (const [index, intro] of intros.entries()) {
    t.mock.method(Math, 'random', () => (index + 0.5) / intros.length)
    const step = encounter()
    assert.equal(step('x').text, intro)
    step('ArrowLeft')
    step('Enter')
    assert.equal(step('Escape').text, intro)
    t.mock.restoreAll()
  }
})

test('each attack slashes, misses and advances the reply count once', () => {
  const step = encounter()
  const intro = step('x').text
  for (const reply of [...fightReplies, ['...']]) {
    assert.equal(step('z').marker, 48)
    for (let i = 0; i < 24; i++) step()
    assert.equal(step().marker, 320)
    assert.equal(step('z').marker, 320)
    for (let i = 1; i < 68; i++) {
      const frame = step('Enter')
      assert.equal(frame.text, '')
      assert.equal(frame.marker, i < 56 ? 320 : undefined)
      assert.equal(frame.miss, i >= 24)
      assert.equal(frame.slash, i >= 5 && i < 15)
    }
    assert.ok(step().centered)
    for (const page of reply) {
      assert.equal(step('x').text, page)
      step('z')
    }
    assert.equal(step().text, intro)
  }
})

test('Item supports keyboard navigation', () => {
  const step = encounter()
  const intro = step('x').text
  step('ArrowRight')
  step('ArrowRight')
  step('z')
  assert.equal(step('x').text, itemReply[0])
  step('z')
  assert.equal(step('x').text, itemReply[1])
  assert.equal(step('x').text, itemReply[0])
  assert.equal(step('x').text, intro)
})

function openMercy(step) {
  for (let i = 0; i < 3; i++) step('ArrowRight')
  return step('z')
}

test('Mercy opens Spare and Flee, and Back returns to the main menu', () => {
  const step = encounter()
  const intro = step('x').text
  assert.equal(openMercy(step).text, '* Spare * Flee')
  assert.equal(step('ArrowRight').selected, 1)
  assert.equal(step('x').text, intro)
})

test('Spare plays its lines and returns to the main menu', () => {
  const step = encounter()
  const intro = step('x').text
  openMercy(step)
  step('z')
  for (const page of mercy.spare) {
    assert.equal(step('x').text, page)
    step('z')
  }
  assert.equal(step().text, intro)
})

test('Flee fades out, tries to close the window, then explains and lets X go back', t => {
  const close = t.mock.fn()
  window.close = close
  const step = encounter()
  const intro = step('x').text
  openMercy(step)
  step('ArrowRight')
  step('z')
  assert.equal(step('x').text, mercy.flee[0])
  step('z')
  for (let i = 0; i < 45; i++) {
    const frame = step('x')
    assert.ok(!frame.drawn.includes(mercy.refused[0]))
  }
  assert.equal(close.mock.callCount(), 1)
  const refused = step()
  for (const line of mercy.refused.filter(Boolean)) assert.ok(refused.drawn.includes(line))
  assert.equal(step('x').text, intro)
  delete window.close
})

test('cancel costs no attempt, Z stops the marker, timeout misses without a slash', () => {
  const step = encounter()
  const intro = step('x').text
  step('z')
  assert.equal(step('Escape').text, intro)
  assert.equal(step('Enter').marker, 48)
  const x = step().marker
  assert.equal(step('z').marker, x)
  for (let i = 0; i < 68; i++) step()
  assert.equal(step('x').text, fightReplies[0][0])
  step('x')
  step('Enter')
  for (let i = 0; i < 50; i++) assert.equal(step().slash, false)
  assert.ok(step().miss)
  for (let i = 0; i < 44; i++) assert.equal(step().slash, false)
  assert.equal(step('x').text, fightReplies[1][0])
})

test('speech bubble stays visible while the lower frame closes around the heart', () => {
  const step = encounter()
  const intro = step('x').text
  step('ArrowRight')
  step('ArrowRight')
  const start = step('z')
  assert.ok(start.centered)
  for (let i = 0; i < 15; i++) step()
  const frame = step('x')
  assert.equal(frame.text, itemReply[0])
  assert.equal(frame.width, 310)
  assert.equal(step('Escape').text, intro)
})

test('Act opens Check in the lower frame and the Resume prelude in the bubble', () => {
  const step = encounter()
  const intro = step('x').text
  step('ArrowRight')
  assert.equal(step('z').text, '* Check * Resume * Skills * Achievements * Projects')
  step('Enter')
  const stats = step('x')
  assert.equal(stats.centered, false)
  assert.equal(stats.text, check[0].replace('\n', ' '))
  assert.match(stats.text, /4\.5 ATK, 1948 DEF/)
  step('z')
  assert.equal(step('x').text, check[1])
  assert.equal(step('z').selected, 0)
  assert.equal(step('ArrowDown').selected, 2)
  assert.equal(step('ArrowRight').selected, 3)
  assert.equal(step('ArrowUp').selected, 1)
  step('z')
  for (const line of resumeIntro) {
    const page = step('x')
    assert.ok(page.centered)
    assert.equal(page.text, line)
    if (line === resumeIntro[0]) step('z')
  }
  assert.equal(step('x').text, resumeIntro[0])
  assert.equal(step('x').selected, 1)
  assert.equal(step('Escape').text, intro)
})

test('Skills switches from narration to speech and preserves each menu selection', () => {
  const step = encounter()
  const intro = step('x').text
  step('ArrowRight')
  step('Enter')
  assert.equal(step('ArrowDown').selected, 2)
  step('z')
  const first = step('x')
  assert.equal(first.centered, false)
  step('z')
  assert.equal(first.text + ' ' + step('x').text, skillsNarration[0])
  step('z')
  const speech = step('x')
  assert.ok(speech.centered)
  assert.equal(speech.text, skillsIntro[0])
  assert.equal(step('z').text, skillTopics.map(t => '* ' + t.label).join(' '))
  for (const [index, topic] of skillTopics.entries()) {
    if (index === 1) step('ArrowRight')
    if (index === 2) step('ArrowDown')
    step('z')
    const pages = []
    for (let i = 0; i < 12; i++) {
      const frame = step('x')
      assert.ok(frame.centered)
      pages.push(frame.text)
      if (step('z').selected !== undefined) break
    }
    assert.equal(pages.join(' '), topic.lines.join(' '))
    assert.equal(step().selected, index)
  }
  assert.equal(step('x').selected, 2)
  assert.equal(step('Escape').text, intro)
})

for (const [label, story, index] of [['Achievements', achievements, 3], ['Projects', projects, 4]]) {
  test(label + ' plays narration, then speech, and returns to the same entry', () => {
    const step = encounter()
    step('x')
    step('ArrowRight')
    step('Enter')
    if (index === 3) {
      step('ArrowDown')
      step('ArrowRight')
    } else {
      step('ArrowUp')
    }
    assert.equal(step().selected, index)
    step('z')
    for (const lines of [story.narration, story.speech]) {
      for (const line of lines) {
        const page = step('x')
        assert.equal(page.centered, lines === story.speech)
        assert.equal(page.text, line)
        step('z')
      }
    }
    if (story === projects) {
      const menu = step()
      assert.equal(menu.text, '* CP Verified * Cadence * Dynamic Compensation * Others')
      assert.equal(menu.selected, 0)
      for (const [i, topic] of projects.topics.entries()) {
        if (i === 2) step('ArrowDown')
        if (i > 0) step('ArrowRight')
        assert.equal(step().selected, i)
        step('z')
        for (const line of topic.lines) {
          const page = step('x')
          assert.ok(page.centered)
          assert.equal(page.text, line)
          step('Enter')
        }
        assert.equal(step().selected, i)
      }
      step('Escape')
    }
    assert.equal(step().selected, index)
  })
}

test('holding C plays a whole reply through and returns to the menu', () => {
  const step = encounter()
  const intro = step('x').text
  step('ArrowRight')
  step('ArrowRight')
  step('z')
  let frame
  for (let i = 0; i < 400; i++) {
    frame = step('c')
    if (frame.text === intro) break
  }
  assert.equal(frame.text, intro)
})
