import { cities, distance, region } from './map.js'

// Keep NPC routes and interactions independent of the real player roster.
export const rivals = {
  rune: {
    name: 'Rune Bot',
    tier: 'Apprentice',
    palette: 2,
    min: 6000,
    spread: 4500,
    accuracy: 0.56,
    gold: 5,
    greeting: 'I’m practicing my timing. Want to race me to five hits?',
  },
  briar: {
    name: 'Briar',
    tier: 'Ranger',
    palette: 3,
    min: 3500,
    spread: 4500,
    accuracy: 0.74,
    gold: 8,
    greeting: 'I learned to cast on the forest trails. Let’s see how quick you are.',
  },
  vex: {
    name: 'Vex',
    tier: 'Archmage',
    palette: 4,
    min: 2200,
    spread: 3100,
    accuracy: 0.88,
    gold: 12,
    greeting: 'My spells hit fast. Think you can beat me to the answer?',
  },
}

const routes = [
  { key: 'rune', dx: -107, dy: 6, width: 18, depth: 12, pace: 0.54 },
  { key: 'briar', dx: 41, dy: 85, width: 18, depth: 9, pace: 0.65 },
  { key: 'vex', dx: -179, dy: 4, width: 10, depth: 8, pace: 0.34 },
  {
    key: 'guide',
    dx: 72,
    dy: -44,
    width: 11,
    depth: 6,
    pace: 0.55,
    name: 'Pip',
    tier: 'Guide',
    greeting:
      'Look for the crossed swords above a mage. Rune Bot is a good first duel. Briar and Vex cast faster.',
  },
  {
    key: 'keeper',
    dx: 201,
    dy: 76,
    width: 17,
    depth: 8,
    pace: 0.68,
    name: 'Jun',
    tier: 'Stable keeper',
    greeting:
      'Pick up purple gems on the roads. Four gems buy a horse at the striped stall. Use Ride to saddle up.',
  },
]

export function locals(town, seconds) {
  return routes.map(({ dx, dy, width, depth, pace, ...person }) => {
    const phase = seconds * pace
    return {
      ...person,
      ...rivals[person.key],
      x: town.x + dx + width * Math.sin(phase),
      y: town.y + dy + depth * Math.cos(phase),
      left: Math.cos(phase) < 0,
    }
  })
}

export const sparRange = 160
export function nearbyRival(p, key, seconds) {
  const town = cities[region(p.x, p.y)]
  return locals(town, seconds).find((n) => n.key === key && n.palette && distance(p, n) <= sparRange)
}

export const stallAt = (town) => ({ x: town.x + 117, y: town.y + 6 })

// A larger exit radius prevents repeated popups while leaving the counter.
export function atShop(p, inside) {
  const counter = stallAt(cities[region(p.x, p.y)])
  return distance(p, counter) < (inside ? 57 : 40)
}
