const audio = typeof AudioContext === 'undefined' ? null : new AudioContext()

const effects = {
  text: new URL('../assets/text.wav', import.meta.url),
  move: new URL('../assets/select-sound.wav', import.meta.url),
  slash: new URL('../assets/slash.wav', import.meta.url),
  start: new URL('../assets/battle-start.wav', import.meta.url),
}

type Effect = keyof typeof effects
const buffers = new Map<Effect, AudioBuffer>()

async function load(name: Effect) {
  if (!audio) return
  try {
    const response = await fetch(effects[name])
    if (!response.ok) throw new Error(response.statusText)
    buffers.set(name, await audio.decodeAudioData(await response.arrayBuffer()))
  } catch (error) {
    console.warn('Could not load sound', name, error)
  }
}

export const audioReady = Promise.all((Object.keys(effects) as Effect[]).map(load))

function unlock() {
  if (audio?.state === 'suspended') void audio.resume()
}

window.addEventListener('keydown', unlock, true)

function play(name: Effect, volume: number) {
  const buffer = buffers.get(name)
  if (!audio || !buffer) return
  const source = audio.createBufferSource()
  source.buffer = buffer
  const gain = audio.createGain()
  gain.gain.value = volume
  source.connect(gain).connect(audio.destination)
  source.start()
}

export function battleStart() {
  // A suspended context holds this cue until the first user gesture.
  play('start', 0.85)
}

export function dialogueBlip() {
  // Never queue a backlog of letters while autoplay is blocked.
  if (audio?.state === 'running') play('text', 0.8)
}

export function menuMove() {
  play('move', 0.35)
}

export function playSlash() {
  play('slash', 0.85)
}
