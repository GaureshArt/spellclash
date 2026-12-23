import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Duel, player } from '../server/duel.js'
import { questions, createDeck } from '../server/questions.js'

test('a full deck gives unique prompts and four distinct answers', () => {
  const draw = createDeck()
  const prompts = new Set()
  for (let n = 0; n < questions.length; n++) {
    const q = draw()
    prompts.add(q.prompt)
    assert.equal(new Set(q.options).size, 4)
    assert.equal(q.options[q.correct], questions.find(row => row.prompt === q.prompt).choices[0])
  }
  assert.equal(prompts.size, questions.length)
})

function match(t) {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] })
  const duel = new Duel('ABCDEF', player('A'), () => {})
  duel.players.push(player('B'))
  duel.players.forEach(p => { p.socket = {} })
  duel.ready(0)
  duel.ready(1)
  t.mock.timers.tick(3000)
  return duel
}

test('only the first correct answer counts, five hits win, rematch resets', t => {
  const duel = match(t)
  for (let n = 1; n <= 5; n++) {
    assert.equal(duel.round, n)
    const { id, question } = duel
    assert.equal(duel.view(1).question.correct, undefined)
    duel.answer(0, id, question.correct)
    duel.answer(1, id, question.correct)
    assert.equal(duel.view(1).question.correct, question.correct)
    assert.deepEqual(duel.players.map(p => p.hp), [5, 5 - n])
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

test('no retries, invalid choices ignored, other player can still hit', t => {
  const duel = match(t)
  const right = duel.question.correct
  for (const pick of [null, '0', 4, -1, 0.5, (right + 1) % 4, right]) duel.answer(0, duel.id, pick)
  assert.equal(duel.phase, 'question')
  assert.equal(duel.view(1).players[0].pick, null)
  duel.answer(1, duel.id, right)
  assert.equal(duel.attacker, 1)
})

test('disconnect pauses the timer, timeout and double miss do no damage', t => {
  const duel = match(t)
  t.mock.timers.tick(10000)
  duel.players[1].socket = null
  duel.updatePresence()
  duel.answer(0, duel.id, duel.question.correct)
  t.mock.timers.tick(15000)
  assert.equal(duel.view(1).left, 5000)
  duel.players[1].socket = {}
  duel.updatePresence()
  t.mock.timers.tick(5000)
  assert.equal(duel.phase, 'result')
  t.mock.timers.tick(2700)
  const wrong = (duel.question.correct + 1) % 4
  duel.answer(0, duel.id, wrong)
  duel.answer(1, duel.id, wrong)
  assert.equal(duel.phase, 'result')
  assert.deepEqual(duel.players.map(p => p.hp), [5, 5])
})
