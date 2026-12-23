import { createDeck } from './questions.js'

export const durations = { countdown: 3000, question: 15000, result: 2700 }

export function player(name, bot = false) {
  return { name, bot, hp: 5, pick: null, ready: bot, token: crypto.randomUUID(), socket: null }
}

export class Duel {
  constructor(code, host, publish, timing = durations) {
    this.code = code
    this.players = [host]
    this.publish = publish
    this.draw = createDeck()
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
    const { prompt, category, options, correct } = this.question || {}
    return {
      code: this.code, me, phase: this.phase, id: this.id, round: this.round,
      paused: this.paused, duration: this.timing[this.phase],
      left: this.paused ? this.remaining : Math.max(0, this.deadline - Date.now()),
      players: this.players.map(({ name, hp, pick, ready, bot, socket }, i) => ({
        name, hp, ready, bot, online: bot || !!socket,
        pick: me === i || revealed ? pick : null
      })),
      question: active ? { prompt, category, options, correct: revealed ? correct : undefined } : null,
      attacker: revealed ? this.attacker : null,
      winner: this.phase === 'over' ? this.winner : null
    }
  }

  ready(index) {
    if (!['lobby', 'over'].includes(this.phase) || this.paused) return
    this.players[index].ready = true
    if (this.players.length === 2 && this.players.every(p => p.ready)) {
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
      this.players.forEach(p => { p.pick = null })
      this.botDelay = 3500 + Math.random() * 5500
    }
    if (phase === 'over') this.winner = this.players.findIndex(p => p.hp > 0)
    this.remaining = this.timing[phase] || 0
    this.schedule()
    this.publish()
  }

  schedule() {
    this.deadline = Date.now() + this.remaining
    if (!this.timing[this.phase]) return
    this.timer = setTimeout(() => {
      if (this.phase === 'question') this.resolve(null)
      else this.enter(this.players.some(p => !p.hp) ? 'over' : 'question')
    }, this.remaining)
    if (this.phase === 'question' && this.players[1].bot && this.players[1].pick === null) {
      this.botTimer = setTimeout(() => {
        const offset = Math.random() < 0.75 ? 0 : 1 + Math.floor(Math.random() * 3)
        this.answer(1, this.id, (this.question.correct + offset) % 4)
      }, this.botDelay)
    }
  }

  answer(index, id, option) {
    if (this.paused || this.phase !== 'question' || id !== this.id || Date.now() >= this.deadline) return
    const p = this.players[index]
    if (p.pick !== null || !Number.isInteger(option) || option < 0 || option > 3) return
    p.pick = option
    if (option === this.question.correct) this.resolve(index)
    else if (this.players.every(p => p.pick !== null)) this.resolve(null)
    else this.publish()
  }

  resolve(attacker) {
    this.attacker = attacker
    if (attacker !== null) this.players[1 - attacker].hp--
    this.enter('result')
  }

  updatePresence() {
    const paused = this.players.some(p => !p.bot && !p.socket)
    if (paused && !this.paused) {
      this.stop()
      this.remaining = Math.max(0, this.deadline - Date.now())
      this.botDelay -= (this.timing.question - this.remaining)
    } else if (!paused && this.paused) this.schedule()
    this.paused = paused
    this.publish()
  }

  stop() {
    clearTimeout(this.timer)
    clearTimeout(this.botTimer)
  }
}
