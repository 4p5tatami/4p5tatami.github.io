import { audioReady } from './engine/audio'
import { fontReady } from './engine/font'
import './style.css'
import { Game } from './engine/game'
import { Encounter } from './scenes/Encounter'

const game = new Game(document.querySelector<HTMLCanvasElement>('#game')!)
await Promise.all([fontReady, audioReady])
game.start(new Encounter(game.input))
