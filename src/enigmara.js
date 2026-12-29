export function enigmara(sprite) {
  const shadow = 0x151328,
    slate = 0x393856,
    stone = 0x625480,
    moss = 0x20756c,
    mint = 0x6dffce,
    gold = 0xe3aa62
  // Uneven courses and strips of moss break up the silhouettes of the ruins.
  function pillar(b, x, rows) {
    for (let n = 0; n < rows; n++) {
      const dx = Math.round(Math.sin(n * 7 + x) * 2)
      b(x + dx, n * 9, 0, 22, 9, 23, shadow)
      b(x + dx, n * 9 + 1, 1, 21, 8, 24, n % 3 ? slate : stone)
      b(x + dx - 7, n * 9 + 6, 14, 4, 2, 2, stone)
    }
    const h = rows * 9
    b(x, h, 0, 28, 5, 29, stone)
    b(x, h + 5, 0, 26, 3, 28, moss)
    for (let i = 0; i < 4; i++) {
      const len = 6 + Math.round(6 * (1 + Math.sin(i * 3 + x)))
      b(x - 10 + i * 4, h + 8 - len, 16, 3, len, 2, moss)
    }
  }
  const gate = sprite(
    210,
    150,
    (b) => {
      for (let i = 0; i < 5; i++) b(0, i * 4, 0, 174 - i * 8, 4, 54 - 5 * i, i % 2 ? slate : stone)
      for (const s of [-1, 1]) {
        pillar(b, s * 68, s < 0 ? 6 : 5)
        pillar(b, s * 41, 9)
        b(s * 41, 20, 16, 11, 45, 2, shadow)
        for (let n = 0; n < 3; n++) {
          b(s * 41, 26 + n * 13, 18, 6, 2, 2, mint)
          b(s * 41 + 2 * s, 26 + n * 13, 18, 2, 6, 2, mint)
        }
      }
      b(0, 20, 0, 62, 61, 24, shadow)
      // The lock glows through the split in the doors.
      for (const [y, w, h] of [
        [21, 16, 6],
        [27, 12, 8],
        [35, 8, 8],
        [43, 16, 4],
        [47, 22, 12],
        [59, 16, 4],
      ])
        b(0, y, 14, w, h, 2, mint)
      for (let n = 0; n < 7; n++) {
        const w = 108 - 12 * n
        b(0, 71 + n * 6, 0, w, 6, 36, n % 2 ? slate : stone)
        for (const s of [-1, 1]) b(s * (w / 2 - 2), 71 + n * 6, 19, 5, 6, 2, gold)
      }
      for (let n = -3; n <= 3; n++) b(0, 87 + n * 4, 21, 54 - 12 * Math.abs(n), 4, 3, shadow)
    },
    0
  )
  const skyline = [5, 9, 3].map((rows, i) =>
    sprite(
      82,
      124,
      (b) => {
        pillar(b, -17, rows)
        pillar(b, 17, i === 1 ? 9 : 3)
        if (i === 1) {
          b(0, 89, 0, 72, 8, 26, slate)
          b(0, 96, 0, 62, 4, 25, moss)
          b(0, 72, 0, 2, 17, 2, gold)
          b(0, 64, 0, 8, 9, 8, mint)
        }
      },
      -0.16
    )
  )
  const node = sprite(44, 48, (b) => {
    b(0, 0, 0, 25, 5, 22, slate)
    b(0, 5, 0, 17, 4, 15, stone)
    for (const s of [-1, 0, 1]) {
      b(s * 6, 9, 0, 4, 8, 4, gold)
      b(s * 6, 17, 0, 4, 5 - s * 2, 4, mint)
    }
  })
  const stall = sprite(78, 74, (b) => {
    b(0, 0, 0, 50, 15, 24, slate)
    b(0, 12, 0, 54, 3, 26, stone)
    for (const s of [-1, 1]) b(s * 21, 15, 0, 6, 20, 10, gold)
    b(0, 33, 0, 56, 7, 26, stone)
    b(0, 40, 0, 54, 3, 24, moss)
    for (let i = -4; i <= 4; i++) b(i * 6, 29 + (i % 2) * 2, 14, 3, 11, 3, i % 2 ? moss : mint)
    for (let i = -2; i <= 2; i++) b(i * 7, 15, 4, 6, 6, 6, i % 2 ? 0xae52ff : 0x52eee8)
  })
  function plaza(c, x, y) {
    // Four mirrored sections of a labyrinth with gaps along the paths.
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        c.save()
        c.translate(x, y)
        c.scale(sx, sy)
        c.fillStyle = '#70608a'
        for (const [u, v, w, h] of [
          [10, 8, 76, 3],
          [10, 8, 3, 40],
          [24, 22, 76, 3],
          [98, 8, 3, 44],
          [24, 22, 3, 42],
          [38, 36, 48, 3],
          [84, 36, 3, 30],
          [40, 50, 30, 3],
          [40, 50, 3, 16],
          [54, 64, 32, 3],
          [112, 8, 3, 58],
          [98, 64, 17, 3],
        ])
          c.fillRect(u, v, w, h)
        c.restore()
      }
  }
  function animate({ box, glow }, x, y, t) {
    const cy = y - 146
    const blink = Math.min(1, Math.abs((t % 5) - 2.5) * 7)
    glow(x, y - 108, 22 + Math.sin(t * 2) * 4, '#299c85')
    for (let n = -2; n <= 2; n++) {
      const w = 38 - 12 * Math.abs(n)
      box(x - w / 2, cy + n * 3 * blink, w, 3, '#70ffd2')
    }
    box(x - 3 + Math.sin(t) * 6, cy - 6 * blink, 6, Math.ceil(15 * blink), '#181435')
    for (let j = 0; j < 16; j++) {
      const p = (t * 0.18 + j * 0.31) % 1
      const u = x + Math.sin(j * 25) * 160 + Math.sin(j + t) * 7,
        v = y + 80 - p * 140
      glow(u, v, 9 * Math.sin(p * Math.PI), '#2b987f')
      if (p > 0.1 && p < 0.9) box(u, v, 2, 2, '#a5ffdb')
    }
  }
  return { stall, gate, node, skyline, plaza, animate }
}
