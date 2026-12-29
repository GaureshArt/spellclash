import { portrait } from './portraits.js'
const bronze = 0xbb6832,
  gold = 0xf5b74f,
  sun = 0xffe598,
  shade = 0x773a2d,
  navy = 0x152840,
  ivory = 0xfff4d5

export function olympia(sprite) {
  const parts = ['Messi', 'Jordan', 'Williams', 'Tendulkar'].map((name, i) => ({
    canvas: portrait(name),
    x: [-213, -112, 112, 213][i],
    y: -82,
  }))
  // A cup-shaped grandstand with open handles and a tunnel through the base.
  const gate = sprite(
    150,
    132,
    (b) => {
      b(0, 0, 0, 122, 8, 42, navy)
      b(0, 8, 0, 108, 22, 36, 0x31577b)
      for (const s of [-1, 1]) {
        for (let j = 0; j < 4; j++) b(s * (20 + j * 9), 10, 20, 5, 16, 3, ivory)
        b(s * 48, 52, 0, 15, 5, 8, bronze)
        b(s * 56, 55, 0, 6, 31, 8, gold)
        b(s * 48, 84, 0, 22, 6, 9, sun)
      }
      b(0, 0, 20, 24, 24, 6, navy)
      b(0, 30, 0, 118, 4, 42, ivory)
      b(0, 34, 0, 47, 6, 20, bronze)
      b(0, 40, 0, 16, 14, 14, gold)
      for (let i = 0; i < 9; i++) {
        const w = 28 + Math.round(54 * Math.sin((i * Math.PI) / 16))
        b(0, 50 + i * 5, 0, w, 5, 28, bronze)
        b(-4, 50 + i * 5, 15, w - 10, 5, 2, gold)
        b(-w / 3, 50 + i * 5, 17, 6, 5, 2, sun)
      }
      b(0, 94, 0, 88, 5, 34, sun)
      for (let i = -2; i <= 2; i++) b(0, 70 + i * 4, 18, 20 - Math.abs(i) * 8, 4, 2, navy)
    },
    0
  )
  function pavilion(type, r) {
    const colors = [0xf27632, 0xd1e94b, 0xf4f3dd]
    return sprite(
      104,
      122,
      (b) => {
        b(0, 0, 0, 2 * r + 10, 7, 44, navy)
        b(0, 7, 0, 2 * r, 17, 36, 0x356b8a)
        for (let i = -2; i <= 2; i++) b(i * 10, 9, 19, 7, 12, 2, i ? 0x81d8e4 : navy)
        b(0, 22, 0, 2 * r + 6, 4, 44, ivory)
        for (let y = -r + 8; y < r; y += 2) {
          const w = Math.round(Math.sqrt(r * r - y * y))
          b(0, 18 + r + y, 0, 2 * w, 2, 30, colors[type])
          const seam = type === 1 ? ivory : navy
          if (type === 0) b(0, 18 + r + y, 16, Math.abs(y) < 2 ? w * 2 : 3, 2, 2, seam)
          if (type === 2) {
            if (Math.abs(y) < 10) b(0, 18 + r + y, 16, 22 - Math.abs(y), 2, 2, navy)
            if (Math.abs(y) > r - 6) b(0, 18 + r + y, 16, 16, 2, 2, navy)
          }
          for (const s of [-1, 1]) {
            const dx = type === 2 ? w - 4 : w * (0.48 + 0.45 * (y / r) ** 2)
            b(s * dx, 18 + r + y, 16, type === 2 ? (Math.abs(y) < 8 ? 12 : 3) : 3, 2, 2, seam)
          }
        }
      },
      0
    )
  }
  const skyline = [pavilion(0, 32), pavilion(1, 28), pavilion(2, 32)]
  const floodlight = sprite(
    62,
    103,
    (b) => {
      b(0, 0, 0, 22, 5, 20, navy)
      b(0, 5, 0, 6, 52, 6, 0x597492)
      b(0, 55, 0, 46, 24, 8, navy)
      for (let i = -2; i <= 2; i++)
        for (const h of [59, 68]) {
          b(i * 8, h, 5, 7, 7, 3, 0x76bfda)
          b(i * 8, h + 1, 7, 5, 5, 1, ivory)
        }
    },
    0
  )
  for (const s of [-1, 1]) {
    parts.push({ canvas: floodlight, x: s * 284, y: -66 })
    parts.push({ canvas: skyline[s < 0 ? 0 : 2], x: s * 250, y: 35 })
    parts.push({ canvas: skyline[1], x: s * 186, y: 165 })
  }
  const node = sprite(34, 46, (b) => {
    b(0, 0, 0, 20, 4, 17, navy)
    for (let i = 0; i < 6; i++)
      b(0, 4 + 4 * i, 0, 15 - i * 2, 4, 15 - i * 2, i === 2 || i === 4 ? ivory : 0xff6025)
  })
  function plaza(c, x, y) {
    c.save()
    c.translate(x, y)
    c.fillStyle = '#bb553d'
    c.beginPath()
    c.roundRect(-232, -118, 464, 246, 112)
    c.fill()
    c.strokeStyle = '#ffdeab'
    c.lineWidth = 2
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      c.roundRect(-230 + 10 * i, -116 + 10 * i, 460 - 20 * i, 242 - 20 * i, 110 - i * 10)
      c.stroke()
    }
    for (let i = -6; i < 6; i++) {
      c.fillStyle = i % 2 ? '#288458' : '#309460'
      c.fillRect(i * 26, -78, 26, 164)
    }
    c.strokeStyle = '#e0ffcd'
    c.strokeRect(-148, -70, 296, 148)
    c.beginPath()
    c.moveTo(0, -70)
    c.lineTo(0, 78)
    c.stroke()
    c.beginPath()
    c.ellipse(0, 4, 40, 28, 0, 0, Math.PI * 2)
    c.stroke()
    for (const s of [-1, 1]) c.strokeRect(s * 148, -38, -s * 44, 84)
    c.restore()
  }
  function animate({ box }, x, y, t) {
    // Camera flashes on the trophy rim.
    const u = x - 40 + ((t * 32) % 80)
    box(u - 3, y - 158, 8, 2, '#ffffff')
    box(u, y - 161, 2, 8, '#ffffff')
  }
  return { gate, node, skyline, parts, stall: pavilion(0, 21), plaza, animate }
}
