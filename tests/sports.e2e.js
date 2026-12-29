import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { sportsQuestions } from '../server/sports.js'
import { cities, sportsCity } from '../shared/map.js'

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH || (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined),
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e))
  const click = (action) => page.click('[data-action="' + action + '"]')
  const snap = async (name) => {
    if (process.env.SNAPSHOTS) await page.screenshot({ path: process.env.SNAPSHOTS + '/' + name + '.png' })
  }
  page.setDefaultTimeout(12000)
  await page.goto(process.env.GAME_URL || 'http://localhost:3000')
  await page.waitForSelector('.online')
  await page.fill('#name', 'Robin')
  await click('create')
  await click('sports')
  await page.waitForSelector('[data-action=solo]')
  await page.waitForTimeout(500)
  await snap('olympia')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(300)
  await snap('olympia-mobile')
  await click('map')
  const route = page.locator('[data-city="' + sportsCity + '"]')
  assert.ok((await route.innerText()).includes(cities[sportsCity].name))
  assert.ok(await route.isDisabled())
  await snap('olympia-atlas')
  await click('dismiss')
  await page.setViewportSize({ width: 1280, height: 800 })
  await click('solo')
  await click('spar')
  await page.waitForSelector('.question .answer')
  const text = await page.locator('.question').innerText()
  await snap('olympia-duel')
  assert.ok(
    sportsQuestions.some((q) => text.toLowerCase().includes(q.prompt.toLowerCase())),
    text
  )
  assert.deepEqual(errors, [])
  console.log('Olympia spawn, atlas and sports duel passed')
} finally {
  await browser.close()
}
