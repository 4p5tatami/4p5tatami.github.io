import { masks } from '../assets/battle.ts'
import { battleStart } from '../engine/audio.ts'
import {
  achievements, check, fightReplies, intros, itemReply, mercy,
  projects, resumeIntro, skillsIntro, skillsNarration,
} from '../content.ts'
import type { Input } from '../engine/input'
import type { Renderer } from '../engine/renderer'
import { Scene } from '../engine/scene.ts'
import { ActMenu } from '../objects/ActMenu.ts'
import { BattleMenu } from '../objects/BattleMenu.ts'
import { DialogueBox } from '../objects/DialogueBox.ts'
import { ResumeViewer } from '../objects/ResumeViewer.ts'
import { Ujan } from '../objects/Ujan.ts'
import { FightMeter } from '../objects/FightMeter.ts'

// Fleeing fades out over a second, then waits half a second for window.close().
const fadeFrames = 30
const closeWait = 15

export class Encounter extends Scene {
  private input: Input
  private portrait = new Ujan()
  private menu: BattleMenu
  private intro!: DialogueBox
  private resume?: ResumeViewer
  private act?: ActMenu
  private response?: { box: DialogueBox; next?: () => void }
  private meter?: FightMeter
  private attempts = 0
  private replyTicks = 0
  private fleeTicks?: number

  constructor(input: Input) {
    super()
    this.input = input
    this.menu = new BattleMenu(input)
  }

  create() {
    this.resume?.close()
    this.resume = undefined
    this.act = undefined
    this.attempts = 0
    this.response = undefined
    this.meter = undefined
    this.fleeTicks = undefined
    this.portrait.create()
    this.menu.create()
    const greeting = intros[Math.floor(Math.random() * intros.length)]
    this.intro = new DialogueBox(this.input, [greeting])
    this.intro.create()
    battleStart()
  }

  private reply(lines: string[], style: 'speech' | 'battle' | 'stats' = 'speech', next?: () => void) {
    this.replyTicks = 0
    const box = new DialogueBox(this.input, lines, style)
    box.create()
    this.response = { box, next }
  }

  private stepAct(menu: ActMenu) {
    const choice = menu.step(this.input)
    if (!choice) return
    switch (choice) {
      case 'Back':
        if (menu.level !== menu.root) menu.level = menu.root
        else this.act = undefined
        break
      case 'Spare':
        this.act = undefined
        this.reply(mercy.spare, 'battle')
        break
      case 'Flee':
        this.act = undefined
        this.reply(mercy.flee, 'battle', () => { this.fleeTicks = 0 })
        break
      case 'Resume':
        this.reply(resumeIntro, 'speech', () => {
          this.resume = new ResumeViewer(this.input.canvas)
        })
        break
      case 'Check':
        this.reply(check, 'stats')
        break
      case 'Achievements':
        this.reply(achievements.narration, 'battle', () => this.reply(achievements.speech))
        break
      case 'Projects':
      case 'Skills': {
        const narration = choice === 'Projects' ? projects.narration : skillsNarration
        const intro = choice === 'Projects' ? projects.speech : skillsIntro
        this.reply(narration, 'battle', () => {
          this.reply(intro, 'speech', () => { menu.level = choice })
        })
        break
      }
      default:
        this.reply(choice.lines)
    }
  }

  private get refused() {
    return this.fleeTicks !== undefined && this.fleeTicks > fadeFrames + closeWait
  }

  private stepFlee(ticks: number) {
    this.fleeTicks = ticks + 1
    if (this.fleeTicks === fadeFrames) {
      try { window.close?.() } catch { /* Browsers refuse tabs they did not open. */ }
    }
    if (this.refused && (this.input.pressed('x') || this.input.pressed('Escape'))) {
      this.fleeTicks = undefined
    }
  }

  step() {
    if (this.fleeTicks !== undefined) return this.stepFlee(this.fleeTicks)
    if (this.resume) {
      if (this.input.pressed('x') || this.input.pressed('Escape')) {
        this.resume.close()
        this.resume = undefined
      } else {
        this.resume.step(this.input)
      }
      return
    }
    this.portrait.step()
    if (this.meter) {
      if (this.meter.aiming && this.intro.backing) {
        this.meter = undefined
        return
      }
      this.meter.step()
      if (this.meter.finished) {
        this.meter = undefined
        this.reply(fightReplies[Math.min(this.attempts, fightReplies.length - 1)])
        this.attempts++
      }
      return
    }

    if (this.response) {
      this.replyTicks++
      const { box, next } = this.response
      if (box.backing && box.firstPage) {
        this.response = undefined
      } else if (box.advancing && box.complete) {
        this.response = undefined
        next?.()
      } else {
        box.step()
      }
      return
    }

    if (this.act) {
      this.stepAct(this.act)
      return
    }

    this.menu.step()
    const confirm = this.input.pressed('z') || this.input.pressed('Enter')
    if (!confirm || !this.intro.complete) {
      this.intro.step()
      return
    }

    this.intro.finishPage()
    switch (this.menu.action) {
      case 'fight':
        this.meter = new FightMeter(this.input)
        this.meter.create()
        break
      case 'item':
        this.reply(itemReply)
        break
      case 'mercy':
        this.act = new ActMenu('Mercy')
        break
      case 'act':
        this.act = new ActMenu()
        break
    }
  }

  private drawFlee(ctx: Renderer, ticks: number) {
    if (this.refused) {
      ctx.fill(0, 0, 640, 480, 'black')
      const top = 240 - mercy.refused.length * 16
      mercy.refused.forEach((line, i) => ctx.text(320 - line.length * 8, top + i * 32, line))
      ctx.text(464, 48, 'X/Esc       Back', 1)
      return
    }
    this.portrait.draw(ctx)
    this.menu.draw(ctx, false)
    ctx.fill(0, 0, 640, 480, `rgba(0, 0, 0, ${Math.min(1, ticks / fadeFrames)})`)
  }

  draw(ctx: Renderer) {
    if (this.fleeTicks !== undefined) return this.drawFlee(ctx, this.fleeTicks)
    if (this.resume) return this.resume.draw(ctx)
    this.portrait.draw(ctx)
    const box = this.response?.box
    this.menu.draw(ctx, !this.meter && !box && !this.act, !!this.act && !box)
    if (this.meter) {
      this.meter.draw(ctx)
      if (this.meter.aiming) {
        ctx.text(464, 16, 'Z/Enter     Strike', 1)
        ctx.text(464, 32, 'X/Esc       Back', 1)
      }
      return
    }

    if (box?.speech) {
      const width = Math.max(310, 576 - this.replyTicks * 18)
      ctx.rect(320 - width / 2, 250, width, 140, '#fffeff', 5)
      ctx.bitmap(masks.heart, 312, 312, '#f4001c')
    }
    if (box) box.draw(ctx)
    else if (this.act) this.act.draw(ctx)
    else this.intro.draw(ctx)

    const x = box?.speech ? 24 : 464
    if ((box ?? this.intro).typing) {
      ctx.text(x, 16, 'X       Finish', 1)
      ctx.text(x, 32, 'Hold C  Fast forward', 1)
      ctx.text(x, 48, box ? 'Esc     Back' : 'Arrows  Move', 1)
      return
    }
    if (!box) ctx.text(x, 16, this.act ? 'Arrows      Move' : 'Left/Right  Move', 1)
    ctx.text(x, 32, box || !this.intro.complete ? 'Z/Enter     Advance' : 'Z/Enter     Select', 1)
    ctx.text(x, 48, 'X/Esc       Back', 1)
  }
}
