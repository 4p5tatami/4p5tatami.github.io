import './style.css'

const canvas = document.querySelector<HTMLCanvasElement>('#game')!
const message = document.querySelector<HTMLElement>('#keyboard-required')!
const userAgent = navigator.userAgent
const phone = /iPhone|iPod/i.test(userAgent) ||
  (/Android/i.test(userAgent) && /Mobile/i.test(userAgent))
// Desktop-site mode can disguise the phone's user agent.
const touchOnly = matchMedia('(any-pointer: coarse) and (not (any-pointer: fine))').matches

if (!phone && !touchOnly) {
  const [{ Game }, { Encounter }, { fontReady }, { audioReady }] = await Promise.all([
    import('./engine/game'),
    import('./scenes/Encounter'),
    import('./engine/font'),
    import('./engine/audio'),
  ])
  const game = new Game(canvas)
  await Promise.all([fontReady, audioReady])
  game.start(new Encounter(game.input))
  requestAnimationFrame(() => {
    message.hidden = true
    canvas.hidden = false
  })
}
