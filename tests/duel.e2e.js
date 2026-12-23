import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { questions } from '../server/questions.js'

const url = process.env.GAME_URL || 'http://localhost:3000'
const executablePath =
  process.env.CHROME_PATH || (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined)
const browser = await chromium.launch({ executablePath })
const errors = []
const snap = async (page, name) => {
  if (!process.env.SNAPSHOTS) return
  for (let i = 0; i < 3; i++) {
    try {
      await page.screenshot({ path: process.env.SNAPSHOTS + '/' + name + '.png' })
      return
    } catch (e) {
      if (i === 2) throw e
      await page.waitForTimeout(300)
    }
  }
}
const click = (p, action) => p.locator('[data-action="' + action + '"]').click()
async function visit(name, link = url, width = 1366, height = 768) {
  const page = await browser.newPage({ viewport: { width, height } })
  page.setDefaultTimeout(8000)
  page.on('pageerror', (err) => {
    console.error(err)
    errors.push(err)
  })
  await page.goto(link)
  await page.waitForSelector('.online')
  await page.fill('#name', name)
  return page
}
try {
  const a = await visit('Aster')
  await a.waitForTimeout(550)
  await snap(a, 'start')
  await click(a, 'create')
  await click(a, 'highkeep')
  await a.waitForSelector('#map')
  await a.waitForTimeout(500)
  await snap(a, 'highkeep')
  const party = (await a.locator('[data-action=invite]').innerText()).trim()
  assert.match(party, /^[A-Z0-9]{6}$/)
  await a.context().grantPermissions(['clipboard-write', 'clipboard-read'])
  await click(a, 'invite')
  const link = await a.evaluate(() => navigator.clipboard.readText())
  assert.equal(link, url + '/?room=' + party)
  const b = await visit('Rhea', link, 390, 844)
  assert.equal(await b.inputValue('#code'), party)
  await click(b, 'enter')
  await click(b, 'neon')
  await b.waitForSelector('#map')
  await a.waitForSelector('.online-count:text("2 online")', { state: 'attached' })
  assert.ok(await b.locator('[data-action=challenge]').isHidden())
  await b.waitForTimeout(500)
  await snap(b, 'neon')
  await click(b, 'fly')
  await b.keyboard.down('d')
  await b.waitForTimeout(500)
  await b.keyboard.up('d')
  await click(b, 'map')
  await b.waitForTimeout(500)
  await snap(b, 'routes')
  await b.locator('[data-city="1"]').click()
  await b.waitForSelector('#gems:text("2")')
  await a.waitForSelector('[data-action=challenge]')
  await b.waitForTimeout(600)
  await snap(b, 'nearby')
  await click(a, 'challenge')
  await b.waitForSelector('[data-action=accept]')
  await snap(b, 'offer')
  await click(b, 'accept')
  for (let i = 1; i <= 5; i++) {
    await a.waitForSelector('.question .answer')
    await b.waitForSelector('.question .answer')
    const prompt = await a.textContent('.quiz h2')
    assert.equal(prompt, await b.textContent('.quiz h2'))
    if (i === 1) {
      await snap(a, 'quiz')
      await snap(b, 'mobile-quiz')
    }
    const correct = questions.find((q) => q.prompt === prompt).choices[0]
    const choices = await a.locator('.answer').allTextContents()
    const answer = choices.findIndex((text) => text.slice(1) === correct)
    assert.notEqual(answer, -1)
    await a.locator('.answer').nth(answer).click()
    await b.waitForSelector('.answer.right')
    if (i === 2) {
      await a.waitForTimeout(350)
      await snap(a, 'magic')
    }
    await b.waitForSelector('.lost:nth-child(' + (6 - i) + ')')
  }
  await a.waitForSelector('h1:text("Victory!")')
  await b.waitForSelector('h1:text("Defeat!")')
  await snap(a, 'won')
  await click(a, 'return')
  await a.waitForSelector('#gems:text("7")')
  await b.waitForSelector('#map')
  await b.reload()
  await b.waitForSelector('#gems:text("2")')
  await click(b, 'shop')
  await b.waitForTimeout(500)
  await snap(b, 'shop')
  await b.locator('[data-buy=gems]').click()
  await b.waitForSelector('#gems:text("5")', { state: 'attached' })
  await b.locator('[data-buy=horse]').click()
  await b.waitForSelector('#gems:text("1")', { state: 'attached' })
  await click(b, 'dismiss')
  await click(b, 'ride')
  await b.waitForSelector('[data-action=ride]:text("Dismount")')
  await snap(b, 'horse')
  await click(b, 'leave')
  await click(b, 'exit')
  await click(b, 'join')
  await b.fill('#code', party)
  await click(b, 'enter')
  await click(b, 'highkeep')
  await b.waitForSelector('[data-action=challenge]')
  await click(b, 'leave')
  await click(b, 'exit')
  // Rune Bot patrols around a point 77 world units west of the host spawn.
  await a.mouse.click(529, 372)
  await click(a, 'spar')
  await a.waitForSelector('.question .answer')
  await click(a, 'leave')
  await click(a, 'return')
  await a.waitForSelector('#map')
  await click(a, 'leave')
  await click(a, 'exit')
  await click(a, 'public')
  await click(a, 'highkeep')
  await click(b, 'public')
  await click(b, 'highkeep')
  await click(b, 'challenge')
  await click(a, 'cancel')
  await a.waitForSelector('dialog', { state: 'hidden' })
  await click(a, 'leave')
  await click(a, 'exit')
  await click(a, 'practice')
  await a.waitForSelector('.question .answer')
  assert.deepEqual(errors, [])
  console.log(
    'PASS • Private invite, city travel, proximity, five-hit victory, rewards, reconnect, shop, horse, code, NPC, public challenges and practice'
  )
} finally {
  await browser.close()
}
