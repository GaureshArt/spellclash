import assert from 'node:assert/strict'
import { test } from 'node:test'
import { purchase } from '../shared/shop.js'
import { cities, region, distance, advance, gems, mapSize } from '../shared/map.js'

test('all destinations are in their own region and all pickups are in bounds', () => {
  for (const [n, c] of cities.entries()) assert.equal(region(c.x, c.y), n)
  for (const g of gems) assert.ok(g.x >= 0 && g.x <= mapSize.x && g.y >= 0 && g.y <= mapSize.y)
})

test('horse beats running, speed is capped diagonally and flight beats horse', () => {
  const start = { x: 1500, y: 1500 }
  const displacements = [{}, { run: true }, { ride: true }, { fly: true }].map((flags) => {
    const player = { ...start, ...flags }
    advance(player, { x: 1, y: 1 }, 1)
    return Math.round(distance(start, player))
  })
  assert.deepEqual(displacements, [60, 108, 150, 175])
})

test('shop debits the right currency, prevents duplicate ownership and rejects invalid orders', () => {
  const p = { gold: 15, balance: 1, inventory: {} }
  assert.ok(!purchase(p, 'horse'))
  assert.ok(!purchase(p, 'anything'))
  assert.ok(purchase(p, 'gems'))
  assert.equal(p.gold, 0)
  assert.equal(p.balance, 4)
  assert.ok(!purchase(p, 'gems'))
  assert.ok(purchase(p, 'horse'))
  assert.equal(p.balance, 0)
  assert.ok(p.inventory.horse)
  p.balance = 6
  assert.ok(!purchase(p, 'horse'))
  assert.equal(p.balance, 6)
})
