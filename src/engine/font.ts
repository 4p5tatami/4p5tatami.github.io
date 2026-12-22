import atlasUrl from '../assets/dialogue.png'

// Printable ASCII in codepoint order, 16 cells per row.
const atlas = new Image()
atlas.src = atlasUrl
const white = document.createElement('canvas')
const ink = document.createElement('canvas')
export const fontReady = atlas.decode().then(() => {
  white.width = atlas.width
  white.height = atlas.height
  const sheet = white.getContext('2d')!
  sheet.drawImage(atlas, 0, 0)
  // The spare cell after ASCII '~' holds lowercase omega.
  sheet.fillStyle = 'white'
  const omega = [0x66, 0xc3, 0xc3, 0xc3, 0xdb, 0xdb, 0x66]
  omega.forEach((bits, row) => {
    for (let x = 0; x < 8; x++) {
      if (bits & (128 >> x)) sheet.fillRect(120 + x, 68 + row, 1, 1)
    }
  })
  ink.width = atlas.width
  ink.height = atlas.height
  const ctx = ink.getContext('2d')!
  ctx.drawImage(white, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, ink.width, ink.height)
})

export function drawText(ctx: CanvasRenderingContext2D, x: number, y: number, text: string, scale: number, color: 'white' | 'black') {
  for (const char of text) {
    const code = char.charCodeAt(0)
    const cell = char === 'ω' ? 95 : (code >= 32 && code <= 126 ? code : 63) - 32
    if (cell !== 0) {
      ctx.drawImage(color === 'black' ? ink : white, (cell % 16) * 8, Math.floor(cell / 16) * 13, 8, 13,
        x, y, 8 * scale, 13 * scale)
    }
    x += 8 * scale
  }
}
