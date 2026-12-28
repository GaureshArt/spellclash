import { rivals } from '../shared/encounters.js'
import { createDeck, harderQuestion, typedMatch } from './questions.js'

export const durations = { countdown: 3000, question: 30000, result: 2700 }

export function player(name, bot = false) {
  return { name, bot, hp: 5, pick: null, inventory: {}, ready: bot, token: crypto.randomUUID(), socket: null }
}

export class Duel {
  constructor(code, host, publish, timing = durations, city) {
    this.code = code
    this.city = city
    this.players = [host]
    this.publish = publish
    this.draw = createDeck(city)
    this.timing = timing
    this.phase = 'lobby'
    this.round = 0
    this.deadline = 0
    this.remaining = 0
    this.paused = false
    this.queuedItems = [{}, {}]
    this.blackoutUntil = [0, 0]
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
      inventory: { ...this.players[me].inventory },
      queuedItems: { ...this.queuedItems[me] },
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
            blackout: this.phase === 'question' && Date.now() < this.blackoutUntil[me],
            options: this.typed
              ? null
              : Date.now() < this.blackoutUntil[me]
                ? options.map(() => null)
                : masked
                  ? options.map((x, i) => (i % 2 === 0 ? null : x))
                  : options,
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
      this.blackoutUntil = [0, 0]
      this.players.forEach(({ inventory }, i) => {
        if (this.queuedItems[i].fog) {
          this.queuedItems[i].fog = false
          this.blackoutUntil[1 - i] = Date.now() + 2000
        }
        if (this.queuedItems[i].curse) {
          this.queuedItems[i].curse = false
          this.questions[1 - i] = harderQuestion(this.city)
        }
        // Consume legacy inventory bought by older builds as a one-round queue.
        if (inventory.fog) {
          inventory.fog = false
          this.blackoutUntil[1 - i] = Date.now() + 2000
        }
        if (inventory.curse) {
          inventory.curse = false
          this.questions[1 - i] = harderQuestion(this.city)
        }
      })
      this.players.forEach((p) => {
        p.pick = null
      })
      const profile = rivals[this.players[1].rival]
      this.botDelay =
        (profile?.min ?? 3500) +
        Math.random() * (profile?.spread ?? 5500) +
        (this.blackoutUntil[1] > Date.now() ? 2000 : 0) +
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
    if (this.phase === 'question' && this.blackoutUntil.some((until) => until > Date.now())) {
      this.fogTimer = setTimeout(() => this.publish(), 2000)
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
    if (Date.now() < this.blackoutUntil[index]) return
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
      p.pick = option
      correct = option === this.questions[index].correct
    }
    if (correct) this.resolve(index)
    else if (this.players.every((p) => p.pick !== null)) this.resolve(null)
    else this.publish()
  }

  useItem(index, key) {
    if (!['countdown', 'question', 'result'].includes(this.phase)) return 'Items can only be used during a duel.'
    const p = this.players[index]
    if (!p?.inventory[key]) return 'You do not have that item.'
    if (key === 'heal') {
      if (p.hp >= 6) return 'Your hearts are already full.'
      p.hp++
      p.inventory.heal = false
      this.healed = true
      this.publish()
      return true
    }
    if (key !== 'fog' && key !== 'curse') return 'That item cannot be used here.'
    if (this.queuedItems[index][key]) return 'That item is already queued for next round.'
    p.inventory[key] = false
    this.queuedItems[index][key] = true
    this.publish()
    return true
  }

  resolve(attacker) {
    this.attacker = attacker
    if (attacker !== null) {
      const target = this.players[1 - attacker]
      target.hp--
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
