import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Duel, player } from '../server/duel.js'
import { questions, createDeck, mathCity, computerCity, puzzleCity } from '../server/questions.js'
import { mathQuestions } from '../server/mathematics.js'
import { computerQuestions } from '../server/computing.js'
import { puzzleQuestions, typedMatch } from '../server/puzzles.js'

const cityOf = new Map([
  [mathQuestions, mathCity],
  [computerQuestions, computerCity],
  [puzzleQuestions, puzzleCity],
])

function coversEveryRow(source) {
  const draw = createDeck(cityOf.get(source))
  const prompts = new Set()
  for (let n = 0; n < source.length; n++) {
    const q = draw()
    prompts.add(q.prompt)
    assert.equal(new Set(q.options).size, 4)
    assert.equal(q.options[q.correct], source.find((row) => row.prompt === q.prompt).choices[0])
  }
  assert.equal(prompts.size, source.length)
}

test('a full deck gives unique prompts and four distinct answers', () => {
  coversEveryRow(questions)
})

test('Axiomoria draws only its own mathematics deck', () => {
  coversEveryRow(mathQuestions)
  assert.deepEqual(
    [...new Set(mathQuestions.map((q) => q.category))],
    [
      'Mental arithmetic',
      'Fractions',
      'Percentages',
      'Geometry & shapes',
      'Patterns & sequences',
      'Logic & riddles',
    ]
  )
  const general = new Set(questions.map((q) => q.prompt))
  assert.equal(mathQuestions.filter((q) => general.has(q.prompt)).length, 0)
  const duel = new Duel('ABCDEF', player('A'), () => {}, undefined, mathCity)
  duel.players.push(player('B'))
  duel.enter('question')
  assert.ok(mathQuestions.some((q) => q.prompt === duel.question.prompt))
  duel.stop()
})

test('Cipherhold draws only its own computer science deck', () => {
  coversEveryRow(computerQuestions)
  assert.deepEqual(
    [...new Set(computerQuestions.map((q) => q.category))],
    ['Code & algorithms', 'Data & memory', 'Networks & the web', 'Hardware & systems']
  )
  const others = [...questions, ...mathQuestions].map((q) => q.prompt)
  assert.equal(computerQuestions.filter((q) => others.includes(q.prompt)).length, 0)
  const duel = new Duel('ABCDEF', player('A'), () => {}, undefined, computerCity)
  duel.players.push(player('B'))
  duel.enter('question')
  assert.ok(computerQuestions.some((q) => q.prompt === duel.question.prompt))
  duel.stop()
})

test('Enigmara asks typed riddles that ignore case, spacing and punctuation', () => {
  const draw = createDeck(puzzleCity)
  const prompts = new Set()
  for (let n = 0; n < puzzleQuestions.length; n++) {
    const q = draw()
    prompts.add(q.prompt)
    assert.equal(q.options, undefined)
    assert.equal(typeof q.answer, 'string')
    assert.ok(q.accept.length)
  }
  assert.equal(prompts.size, puzzleQuestions.length)
  const others = [...questions, ...mathQuestions, ...computerQuestions].map((r) => r.prompt)
  assert.equal(puzzleQuestions.filter((q) => others.includes(q.prompt)).length, 0)

  const riddle = puzzleQuestions.find((q) => q.answer === 'keyboard')
  for (const typed of ['keyboard', 'KEYBOARD', 'KeyBoard', '  keyboard  ', 'keyboard!', 'a keyboard'])
    assert.ok(typedMatch(riddle, typed), typed)
  for (const typed of ['keybord', 'kb', '', '   ']) assert.equal(typedMatch(riddle, typed), false, typed)
})

test('typed rounds grade the text and reject option indexes', () => {
  const duel = new Duel('ABCDEF', player('A'), () => {}, undefined, puzzleCity)
  duel.players.push(player('B'))
  duel.players.forEach((p) => {
    p.socket = {}
  })
  duel.enter('question')
  assert.equal(duel.typed, true)
  assert.equal(duel.view(0).question.options, null)
  duel.answer(0, duel.id, 0)
  assert.equal(duel.players[0].pick, null)
  duel.answer(0, duel.id, undefined, 'definitely wrong')
  assert.equal(duel.phase, 'question')
  duel.answer(1, duel.id, undefined, '  ' + duel.questions[1].answer.toUpperCase() + ' ')
  assert.equal(duel.attacker, 1)
  assert.equal(duel.view(0).question.answer, duel.questions[0].answer)
  duel.stop()
})

test('another city keeps the mixed general deck', () => {
  // Tidehaven is region 0, which has no themed deck of its own.
  const duel = new Duel('ABCDEF', player('A'), () => {}, undefined, 0)
  duel.players.push(player('B'))
  duel.enter('question')
  assert.ok(questions.some((q) => q.prompt === duel.question.prompt))
  assert.equal(
    mathQuestions.some((q) => q.prompt === duel.question.prompt),
    false
  )
  assert.equal(
    computerQuestions.some((q) => q.prompt === duel.question.prompt),
    false
  )
  assert.equal(
    puzzleQuestions.some((q) => q.prompt === duel.question.prompt),
    false
  )
  duel.stop()
})

function match(t) {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] })
  const duel = new Duel('ABCDEF', player('A'), () => {})
  duel.players.push(player('B'))
  duel.players.forEach((p) => {
    p.socket = {}
  })
  duel.ready(0)
  duel.ready(1)
  t.mock.timers.tick(3000)
  return duel
}

test('only the first correct answer counts, five hits win, rematch resets', (t) => {
  const duel = match(t)
  for (let n = 1; n <= 5; n++) {
    assert.equal(duel.round, n)
    const { id, question } = duel
    assert.equal(duel.view(1).question.correct, undefined)
    duel.answer(0, id, question.correct)
    duel.answer(1, id, question.correct)
    assert.equal(duel.view(1).question.correct, question.correct)
    assert.deepEqual(
      duel.players.map((p) => p.hp),
      [5, 5 - n]
    )
    t.mock.timers.tick(2700)
    duel.answer(0, id, 0)
  }
  assert.equal(duel.phase, 'over')
  assert.equal(duel.winner, 0)
  duel.ready(1)
  assert.equal(duel.phase, 'over')
  duel.ready(0)
  assert.equal(duel.phase, 'countdown')
  assert.equal(duel.players[1].hp, 5)
})

test('no retries, invalid choices ignored, other player can still hit', (t) => {
  const duel = match(t)
  const right = duel.question.correct
  for (const pick of [null, '0', 4, -1, 0.5, (right + 1) % 4, right]) duel.answer(0, duel.id, pick)
  assert.equal(duel.phase, 'question')
  assert.equal(duel.view(1).players[0].pick, null)
  duel.answer(1, duel.id, right)
  assert.equal(duel.attacker, 1)
})

test('disconnect pauses the timer, timeout and double miss do no damage', (t) => {
  const duel = match(t)
  t.mock.timers.tick(10000)
  duel.players[1].socket = null
  duel.updatePresence()
  duel.answer(0, duel.id, duel.question.correct)
  t.mock.timers.tick(15000)
  assert.equal(duel.view(1).left, 20000)
  duel.players[1].socket = {}
  duel.updatePresence()
  t.mock.timers.tick(20000)
  assert.equal(duel.phase, 'result')
  t.mock.timers.tick(2700)
  const wrong = (duel.question.correct + 1) % 4
  duel.answer(0, duel.id, wrong)
  duel.answer(1, duel.id, wrong)
  assert.equal(duel.phase, 'result')
  assert.deepEqual(
    duel.players.map((p) => p.hp),
    [5, 5]
  )
})

test('mist blocks hidden options server-side and clears after three seconds', (t) => {
  const d = match(t)
  d.players[0].inventory.fog = true
  d.answer(0, d.id, d.question.correct)
  t.mock.timers.tick(2700)
  assert.equal(d.round, 2)
  assert.deepEqual(
    d.view(1).question.options.filter((x) => x === null),
    [null, null]
  )
  assert.ok(d.view(0).question.options.every(Boolean))
  d.answer(1, d.id, 0)
  assert.equal(d.players[1].pick, null)
  t.mock.timers.tick(3000)
  assert.deepEqual(d.view(0).question, d.view(1).question)
  assert.equal(d.players[0].inventory.fog, false)
})

test('curse replaces only the opposing prompt and grades the matching answer', (t) => {
  const d = match(t)
  d.players[0].inventory.curse = true
  for (let i = 0; i < 2; i++) {
    d.answer(0, d.id, d.question.correct)
    t.mock.timers.tick(2700)
  }
  assert.equal(d.view(1).question.category, 'Riddle curse')
  assert.notEqual(d.view(0).question.prompt, d.view(1).question.prompt)
  const [a, b, c] = d.view(1).question.prompt.match(/\d+/g).map(Number)
  d.answer(1, d.id, d.view(1).question.options.indexOf(String(a * b - c)))
  assert.equal(d.attacker, 1)
  assert.equal(d.players[0].hp, 4)
  assert.equal(d.players[0].inventory.curse, false)
})

test('a life potion is spent once at one HP and cannot exceed maximum health', (t) => {
  const d = match(t)
  d.players[1].inventory.heal = true
  for (const hp of [4, 3, 2, 2, 1, 0]) {
    d.answer(0, d.id, d.question.correct)
    assert.equal(d.players[1].hp, hp)
    t.mock.timers.tick(2700)
  }
  assert.equal(d.winner, 0)
  assert.equal(d.players[1].inventory.heal, false)
})
