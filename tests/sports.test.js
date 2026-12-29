import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cities, roads, region, sportsCity } from '../shared/map.js'
import { sportsQuestions } from '../server/sports.js'
import { createDeck, harderQuestion } from '../server/questions.js'

test('Olympia and its duel plaza belong to the sports region', () => {
  const city = cities[sportsCity]
  assert.equal(city.name, 'Olympia')
  assert.equal(roads.filter((r) => r.includes(city)).length, 4)
  for (const dx of [-200, 0, 200])
    for (const dy of [-150, 0, 150]) assert.equal(region(city.x + dx, city.y + dy), sportsCity)
})
test('Olympia deals one full sports deck and keeps harder replacements in it', () => {
  const draw = createDeck(sportsCity)
  const remaining = new Map(sportsQuestions.map((q) => [q.prompt, q]))
  for (const row of sportsQuestions) {
    const q = draw()
    assert.equal(new Set(q.options).size, 4)
    assert.equal(q.options[q.correct], remaining.get(q.prompt).choices[0])
    remaining.delete(q.prompt)
    const replacement = harderQuestion(sportsCity, row.prompt)
    assert.equal(replacement.difficulty, 'hard')
    assert.notEqual(replacement.prompt, row.prompt)
    assert.ok(sportsQuestions.some((s) => s.prompt === replacement.prompt))
  }
  assert.equal(remaining.size, 0)
})
