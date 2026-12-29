// A single fixed world definition for physics, pickups, atlas and scenery.
export const cities = [
  { name: 'Tidehaven', x: 348, y: 770, landmark: 'Harbor Gate' },
  { name: 'Cipherhold', x: 1840, y: 830, landmark: 'Logic Gate' },
  { name: 'Axiomoria', x: 3180, y: 770, landmark: 'Sum Spire' },
  { name: 'Enigmara', x: 4500, y: 690, landmark: 'Riddle Vault' },
  { name: 'Sunfields', x: 660, y: 2400, landmark: 'Old Mill' },
  { name: 'Elderwood', x: 1960, y: 2250, landmark: 'Sylvan Tree' },
  { name: 'Veil Ruins', x: 3280, y: 2460, landmark: 'Lost Portal' },
  { name: 'Ember Hills', x: 4520, y: 2370, landmark: 'Fire Shrine' },
  { name: 'Olympia', x: 1250, y: 1540, landmark: 'Champions' },
]
export const sportsCity = 8
export const mapSize = { x: 5120, y: 3200 }
export const reach = 95,
  fare = 3
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export const roads = []
export const gems = cities.flatMap(({ x, y }) =>
  [
    [86, 48],
    [-105, 72],
    [20, 145],
    [-155, -68],
    [158, -57],
    [185, 118],
  ].map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
)
for (let n = 0; n < cities.length; n++) {
  const a = cities[n]
  // Olympia sits between the four western cities in the original grid.
  const links =
    n === sportsCity
      ? [0, 1, 4, 5].map((i) => cities[i])
      : [n % 4 < 3 && cities[n + 1], n < 4 && cities[n + 4]]
  for (const b of links) {
    if (!b) continue
    const points = [a]
    for (let i = 1; i < 16; i++) {
      const k = i / 16,
        bend = Math.sin(k * Math.PI * 2) * 65
      const p = {
        x: a.x + (b.x - a.x) * k + (Math.abs(b.y - a.y) > 1000 ? bend : 0),
        y: a.y + (b.y - a.y) * k + (Math.abs(b.x - a.x) > 1000 ? bend : 0),
      }
      points.push(p)
      // Leave the stadium and statue sightlines clear.
      if (i % 3 === 0 && (n !== sportsCity || i > 3)) gems.push(p)
    }
    roads.push([...points, b])
  }
}
export const coast = (y) => 110 + 44 * Math.sin(y / 93) + 28 * Math.sin(y / 36)
export function region(x, y) {
  const arena = cities[sportsCity]
  if ((x - arena.x) ** 2 + (y - arena.y) ** 2 < 490 ** 2) return sportsCity
  const col = Math.min(
    3,
    Math.max(0, Math.floor((x + Math.sin(y / 131) * 100 + Math.cos(y / 52) * 45) / 1280))
  )
  return col + (y > 1600 + Math.sin(x / 172) * 146 + Math.cos(x / 40) * 23 ? 4 : 0)
}
export function advance(p, dir, dt) {
  const speed = p.fly ? 175 : p.ride ? 150 : p.run ? 108 : 60
  const step = (dt * speed) / Math.max(1, Math.hypot(dir.x, dir.y))
  const y = Math.max(0, Math.min(mapSize.y, p.y + dir.y * step))
  const x = Math.max(p.fly ? 0 : coast(y), Math.min(mapSize.x, p.x + dir.x * step))
  // Towers have solid bases. Sliding along their edges keeps entrances clear.
  const blocked = (x, y) =>
    !p.fly && cities.some((c) => Math.abs(x - c.x) < 74 && y < c.y - 58 && y > c.y - 100)
  if (!blocked(p.x, y)) p.y = y
  if (!blocked(x, p.y)) p.x = x
}

export const riverX = (y) => 2500 + 130 * Math.sin(y / 205) + 40 * Math.sin(y / 52)
