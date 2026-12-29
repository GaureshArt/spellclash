export function cipherhold(sprite) {
  const navy = 0x10132e,
    steel = 0x343e69,
    rim = 0x57619a
  const cyan = 0x40ffef,
    pink = 0xff3993
  function rack(b, x, h, w, light) {
    b(x, 0, 0, w, h, 36, navy)
    b(x, h, 0, w - 8, 7, 25, steel)
    b(x + 5, h + 7, 0, 2, 15, 2, rim)
    b(x + 5, h + 21, 0, 3, 3, 3, pink)
    for (let i = 6; i < h - 4; i += 8) {
      b(x, i, 19, w - 6, 5, 3, steel)
      for (let j = 0; j < 4; j++)
        b(x - w / 2 + 7 + j * 5, i + 1, 21, 3, 2, 1, (j + i / 8) % 3 < 1 ? light : rim)
    }
    for (const s of [-1, 1]) {
      b(x + s * (w / 2 - 2), 0, 20, 4, h, 6, rim)
      b(x + s * (w / 2 - 2), h / 3, 24, 2, (h * 2) / 3, 1, light)
    }
    b(x, h - 4, 0, w + 4, 4, 46, light)
    b(x, 0, 0, w + 4, 6, 46, steel)
  }
  const skyline = [cyan, pink, 0xa489ff].map((light, i) =>
    sprite(90, 158, (b) => {
      rack(b, 8, 70 + i * 23, 40, light)
      rack(b, -19, 54 - i * 8, 30, i ? cyan : pink)
    })
  )
  const gate = sprite(
    208,
    148,
    (b) => {
      for (const s of [-1, 1]) {
        rack(b, s * 63, 88, 38, s < 0 ? pink : cyan)
        b(s * 30, 0, 0, 16, 75, 42, steel)
        b(s * 23, 0, 22, 3, 58, 2, cyan)
        for (let i = 0; i < 4; i++) b(s * 31, 9 + i * 8, 22, 7, 3, 2, pink)
      }
      // Suspended terminal and a pixel prompt.
      b(0, 49, 0, 104, 43, 50, steel)
      b(0, 52, 26, 98, 37, 3, navy)
      b(0, 49, 28, 100, 2, 2, cyan)
      for (let i = -2; i <= 2; i++) b(-10 - Math.abs(i) * 5, 68 + i * 5, 29, 6, 5, 2, cyan)
      b(11, 58, 29, 18, 4, 2, pink)
      for (const s of [-1, 1])
        for (let i = 0; i < 6; i++) b(s * 39, 57 + 5 * i, 29, 10, 2, 1, i % 3 ? steel : pink)
    },
    0
  )
  const node = sprite(36, 50, (b) => {
    b(0, 0, 0, 14, 6, 14, steel)
    b(0, 6, 0, 9, 21, 9, navy)
    b(0, 20, 0, 11, 6, 11, cyan)
    b(0, 26, 0, 12, 3, 12, rim)
  })
  const stall = sprite(78, 74, (b) => {
    b(0, 0, 0, 50, 15, 24, steel)
    b(0, 6, 13, 46, 2, 2, pink)
    for (const s of [-1, 1]) b(22 * s, 14, 0, 3, 23, 4, cyan)
    b(0, 32, 0, 58, 10, 30, navy)
    b(0, 32, 16, 58, 2, 2, cyan)
    for (let i = -3; i <= 3; i++) b(i * 7, 36, 16, 4, 4, 2, i % 2 ? pink : rim)
    for (let i = -2; i <= 2; i++) b(i * 7, 15, 4, 6, 6, 6, i % 2 ? 0xae52ff : 0x52eee8)
  })
  function plaza(c, x, y) {
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        c.fillStyle = i % 2 ? '#d34693' : '#359cae'
        const u = x + s * (58 + 12 * i),
          v = y + 54 - i * 12
        c.fillRect(u, y - 82, 2, v - y + 82)
        c.fillRect(Math.min(u, u - s * 32), v, 34, 2)
        c.fillRect(u - s * 32 - 2, v - 2, 6, 6)
      }
  }
  function animate({ box, glow }, x, y, t) {
    glow(x, y - 132, 37, '#087ba4')
    box(x - 43, y - 151 + ((t * 22) % 31), 86, 1, '#80ffff80')
    for (const s of [-1, 1]) {
      const p = (t * 43) % 136
      box(x + s * (58 - Math.max(0, p - 104)), y - 50 + Math.min(104, p), 3, 4, '#caffff')
      glow(x + s * 63, y - 145, 25 + 4 * Math.sin(t * 3), '#4931bd')
    }
  }
  return { stall, skyline, gate, node, plaza, animate }
}
