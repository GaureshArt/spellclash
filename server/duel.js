import { rivals } from '../shared/encounters.js'
import { createDeck, isTyped, riddle, typedMatch } from './questions.js'

export const durations = { countdown: 3000, question: 30000, result: 2700 }

export function player(name, bot = false) {
  return { name, bot, hp: 5, pick: null, inventory: {}, ready: bot, token: crypto.randomUUID(), socket: null }
}

export class Duel {
  constructor(code, host, publish, timing = durations, city) {
    this.code = code
    this.players = [host]
    this.publish = publish
    this.draw = createDeck(city)
    this.timing = timing
    this.phase = 'lobby'
    this.round = 0
    this.deadline = 0
    this.remaining = 0
    this.paused = false
  }

  view(me) {
    const revealed = this.phase === 'result'
    const active = this.phase === 'question' || revealed
    const { prompt, category, options, correct } = this.questions?.[me] || {}
    const masked = this.phase === 'question' && this.fog[me]
    const left = this.paused ? this.remaining : Math.max(0, this.deadline - Date.now())
    return {
      code: this.code,
      rival: this.players[1]?.rival,
      me,
      phase: this.phase,
      id: this.id,
      round: this.round,
      paused: this.paused,
      duration: this.timing[this.phase],
      left,
      healed: revealed && this.healed,
      players: this.players.map(({ name, hp, pick, ready, bot, socket }, i) => ({
        name,
        hp,
        ready,
        bot,
        online: bot || !!socket,
        pick: me === i || revealed ? pick : null,
      })),
      question: active
        ? {
            prompt,
            category,
            typed: !!this.typed,
            options: this.typed ? null : masked ? options.map((x, i) => (i % 2 === 0 ? null : x)) : options,
            correct: revealed ? correct : undefined,
            // A typed riddle reveals its accepted answer once the round ends.
            answer: revealed && this.typed ? this.questions[me].answer : undefined,
          }
        : null,
      attacker: revealed ? this.attacker : null,
      winner: this.phase === 'over' ? this.winner : null,
    }
  }

  ready(index) {
    if (!['lobby', 'over'].includes(this.phase) || this.paused) return
    this.players[index].ready = true
    if (this.players.length === 2 && this.players.every((p) => p.ready)) {
      this.round = 0
      for (const p of this.players) Object.assign(p, { hp: 5, pick: null, ready: p.bot })
      this.enter('countdown')
    } else this.publish()
  }

  enter(phase) {
    this.stop()
    this.phase = phase
    this.id = crypto.randomUUID()
    if (phase === 'question') {
      this.round++
      this.question = this.draw()
      this.typed = this.question.options === undefined
      this.questions = [this.question, this.question]
      this.fog = [false, false]
      this.healed = false
      this.players.forEach(({ inventory }, i) => {
        if (this.round === 2 && inventory.fog) {
          inventory.fog = false
          this.fog[1 - i] = true
        }
        if (this.round === 3 && inventory.curse) {
          inventory.curse = false
          this.questions[1 - i] = riddle()
        }
      })
      this.players.forEach((p) => {
        p.pick = null
      })
      const profile = rivals[this.players[1].rival]
      this.botDelay =
        (profile?.min ?? 3500) +
        Math.random() * (profile?.spread ?? 5500) +
        (this.fog[1] ? 2500 : 0) +
        (this.questions[1] !== this.question ? 1800 : 0)
    }
    if (phase === 'over') this.winner = this.players.findIndex((p) => p.hp > 0)
    this.remaining = this.timing[phase] || 0
    this.schedule()
    this.publish()
  }

  schedule() {
    this.remainingAtStart = this.remaining
    this.deadline = Date.now() + this.remaining
    if (!this.timing[this.phase]) return
    this.timer = setTimeout(() => {
      if (this.phase === 'question') this.resolve(null)
      else this.enter(this.players.some((p) => !p.hp) ? 'over' : 'question')
    }, this.remaining)
    if (this.phase === 'question' && this.fog.some(Boolean)) {
      this.fogTimer = setTimeout(
        () => {
          this.fog = [false, false]
          this.publish()
        },
        Math.max(0, 3000 - this.timing.question + this.remaining)
      )
    }
    if (this.phase === 'question' && this.players[1].bot && this.players[1].pick === null) {
      this.botTimer = setTimeout(() => {
        const hit = Math.random() < (rivals[this.players[1].rival]?.accuracy ?? 0.75)
        if (this.typed) {
          const answer = this.questions[1].answer
          this.answer(1, this.id, undefined, hit ? answer : answer + 'x')
          return
        }
        const offset = hit ? 0 : 1 + Math.floor(Math.random() * 3)
        this.answer(1, this.id, (this.questions[1].correct + offset) % 4)
      }, this.botDelay)
    }
  }

  answer(index, id, option, text) {
    if (this.paused || this.phase !== 'question' || id !== this.id || Date.now() >= this.deadline) return
    const p = this.players[index]
    if (p.pick !== null) return
    let correct
    if (this.typed) {
      const guess = typeof text === 'string' ? text.slice(0, 64) : ''
      if (!guess.trim()) return
      p.pick = guess
      correct = typedMatch(this.questions[index], guess)
    } else {
      if (!Number.isInteger(option) || option < 0 || option > 3) return
      if (this.fog[index] && option % 2 === 0) return
      p.pick = option
      correct = option === this.questions[index].correct
    }
    if (correct) this.resolve(index)
    else if (this.players.every((p) => p.pick !== null)) this.resolve(null)
    else this.publish()
  }

  resolve(attacker) {
    this.attacker = attacker
    if (attacker !== null) {
      const target = this.players[1 - attacker]
      target.hp--
      if (target.hp === 1 && target.inventory.heal) {
        target.inventory.heal = false
        target.hp++
        this.healed = true
      }
    }
    this.enter('result')
  }

  updatePresence() {
    const paused = this.players.some((p) => !p.bot && !p.socket)
    if (paused && !this.paused) {
      this.stop()
      this.remaining = Math.max(0, this.deadline - Date.now())
      this.botDelay -= this.remainingAtStart - this.remaining
    } else if (!paused && this.paused) this.schedule()
    this.paused = paused
    this.publish()
  }

  stop() {
    clearTimeout(this.timer)
    clearTimeout(this.botTimer)
    clearTimeout(this.fogTimer)
  }
}
