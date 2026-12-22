import './style.css'

const canvas = document.querySelector<HTMLCanvasElement>('#game')!
const message = document.querySelector<HTMLElement>('#keyboard-required')!
// Device detection runs inline in index.html so the notice never flashes.
if (document.documentElement.classList.contains('has-keyboard')) {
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
