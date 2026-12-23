import assert from 'node:assert/strict'
import { test } from 'node:test'
import { atShop, locals, nearbyRival, rivals, stallAt } from '../shared/encounters.js'
import { cities } from '../shared/map.js'
import { wifiHost } from '../server/invite.js'

test('all towns have three dueling mages and two non-combatants', () => {
  for (const city of cities) {
    const people = locals(city, 12345)
    assert.equal(people.length, 5)
    for (const npc of people) {
      const rival = nearbyRival(npc, npc.key, 12345)
      if (npc.palette) assert.equal(rival.name, rivals[npc.key].name)
      else assert.equal(rival, undefined)
      assert.equal(nearbyRival({ x: 0, y: 0 }, npc.key, 12345), undefined)
    }
    assert.equal(nearbyRival(city, 'other', 12345), undefined)
  }
})

test('shop opens at the counter, stays dismissed while nearby, and rearms after leaving', () => {
  for (const city of cities) {
    const stall = stallAt(city)
    let wasInside = false,
      visits = 0
    for (const dx of [-147, -72, -35, -9, 0, 23, 46, 36, 59, 47, 26]) {
      const inside = atShop({ x: stall.x + dx, y: stall.y }, wasInside)
      if (inside && !wasInside) visits++
      wasInside = inside
    }
    assert.equal(visits, 2)
  }
})

test('only local browsers get a Wi-Fi host suggestion and virtual adapters are skipped', () => {
  const interfaces = {
    docker0: [{ family: 'IPv4', address: '172.17.0.1' }],
    eth0: [{ family: 'IPv4', address: '10.0.0.21' }],
    wlo1: [{ family: 'IPv4', address: '192.168.1.10' }],
  }
  const req = { headers: {}, socket: { remoteAddress: '127.0.0.1' } }
  assert.equal(wifiHost(req, interfaces), '192.168.1.10')
  assert.equal(wifiHost(req, {}), undefined)
  assert.equal(wifiHost({ ...req, headers: { 'x-forwarded-for': '192.0.2.7' } }, interfaces), undefined)
  assert.equal(wifiHost({ ...req, socket: { remoteAddress: '192.168.1.2' } }, interfaces), undefined)
})
