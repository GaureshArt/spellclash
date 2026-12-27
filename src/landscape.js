import { stallAt } from '../shared/encounters.js'
import { box, part, renderer } from './voxel.js'
import { cities, coast, mapSize, roads, region, riverX } from '../shared/map.js'

function sprite(w, h, build, angle = -0.32) {
  const canvas = document.createElement('canvas')
  const mesh = part()
  mesh.rotation.y = angle
  mesh.position.set(w / 2, 14, 0)
  build((...args) => box(mesh, ...args))
  const view = renderer(canvas)
  view.resize(w, h, mesh)
  view.paint()
  return canvas
}
function tree(hue) {
  const greens = [
    [0x175c50, 0x198742, 0x54ac32, 0x99cf37],
    [0x144554, 0x16604c, 0x118258, 0x37ab47],
    [0x963651, 0xc24443, 0xf67f30, 0xffbf45],
  ][hue]
  return sprite(64, 88, (b) => {
    b(0, 0, 0, 8, 29, 8, 0x63373b)
    b(2, 4, 3, 2, 20, 2, 0xa05c37)
    for (const [x, y, z, size] of [
      [-6, 16, 2, 21],
      [10, 22, 0, 17],
      [0, 25, -7, 24],
      [-4, 32, 3, 19],
    ]) {
      b(x, y, z, size, 9, size, greens[0])
      b(x, y + 4, z, size + 3, 8, size + 3, greens[1])
      b(x, y + 11, z, size - 2, 6, size - 2, greens[2])
      b(x, y + 16, z, size - 9, 3, size - 9, greens[3])
      b(x + 4, y + 10, z + size / 2, 5, 3, 4, greens[3])
    }
  })
}
function cottage(color) {
  return sprite(112, 105, (b) => {
    b(0, 0, 0, 55, 32, 43, 0xe8a763)
    b(0, 0, 0, 58, 4, 45, 0x8a5145)
    for (const x of [-24, 24]) b(x, 0, 22, 5, 32, 3, 0x7f4334)
    b(-9, 0, 22, 15, 23, 3, 0x603037)
    b(-5, 8, 24, 2, 2, 2, 0xffe56e)
    b(11, 10, 22, 15, 13, 3, 0x762d38)
    b(11, 12, 24, 11, 9, 2, 0x8bffff)
    b(11, 11, 25, 2, 12, 2, 0x762d38)
    b(0, 31, 0, 65, 4, 55, 0x843237)
    for (let i = 0; i < 7; i++) b(0, 35 + 4 * i, 0, 64 - 6 * i, 4, 55 - 6 * i, color)
    // Timber braces, tile courses, planter and flower heads.
    for (let i = 0; i < 6; i++) {
      for (let x = -24 + 3 * i; x < 25 - 3 * i; x += 10)
        b(x + (i % 2) * 3, 35 + 4 * i, 27 - 3 * i, 8, 1, 2, 0x412745)
    }
    for (const x of [-19, 1, 21]) b(x, 4, 22, 2, 27, 2, 0x9d5233)
    b(0, 27, 23, 51, 3, 3, 0x804033)
    b(11, 8, 25, 16, 3, 3, 0x814036)
    for (let i = 0; i < 4; i++) {
      b(5 + i * 4, 11, 26, 4, 2, 2, 0x388135)
      b(5 + i * 4, 12 + (i % 2), 26, 2, 2, 2, i % 2 ? 0xff677c : 0xffdd41)
    }
    b(-14, 42, -5, 8, 23, 8, 0x804146)
    b(-14, 62, -5, 10, 4, 10, 0x9d6153)
  })
}
function gate(fort) {
  return sprite(
    256,
    165,
    (b) => {
      const stone = fort ? 0xa64d32 : 0xdc9455
      const trim = fort ? 0xca6b3b : 0xffc770
      const dark = fort ? 0x693336 : 0x985032
      const roof = fort ? 0xdc4927 : 0x338596
      for (const s of [-1, 1]) {
        b(s * 55, 0, 0, 57, 46, 22, stone)
        for (let n = 0; n < 6; n++) b(s * (27 + 10 * n), 46, 0, 6, 6, 22, trim)
        for (let n = 0; n < 3; n++) {
          b(s * (37 + 10 * n), 19, 11, 6, 16, 3, dark)
          b(s * (37 + 10 * n), 19, 13, 4, 14, 2, 0x412938)
        }
        for (const x of [24, 76]) {
          let h = x === 24 ? 82 : 60
          b(s * x, 0, 0, 21, h, 32, stone)
          b(s * x, 1, 0, 25, 7, 36, dark)
          b(s * x, h - 7, 0, 26, 6, 37, dark)
          b(s * x, h - 4, 0, 28, 4, 39, trim)
          b(s * x, 31, 0, 23, 4, 33, trim)
          for (const dx of [-7, 7]) b(s * x + dx, 9, 16, 3, h - 16, 2, trim)
          b(s * x, h - 32, 16, 6, 14, 3, 0x3e2340)
          for (let n = 0; n < 5; n++) b(s * x, h + n * 4, 0, 24 - 4 * n, 4, 30 - 5 * n, roof)
          b(s * x, h + 18, 0, 2, 16, 2, 0xffc432)
          b(s * x + 7, h + 26, 0, 13, 7, 2, 0xff4527)
        }
        for (let i = 0; i < 4; i++) b(s * (13 - 1.5 * i), 34 + 4 * i, 0, 4 + i * 3, 5, 23, trim)
      }
      for (const s of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          b((i % 2 ? 26 : 21) * s, 11 + i * 5, 16, 5, 2, 1, i % 2 ? trim : dark)
          b((i % 2 ? 48 : 40) * s, 5 + i * 5, 11, 6, 1, 1, dark)
        }
        b(76 * s, 25, 17, 12, 22, 2, 0x302c61)
        b(76 * s, 23, 18, 8, 3, 1, 0xedba5b)
        b(76 * s, 21, 18, 4, 2, 1, 0xedba5b)
        b(76 * s, 31, 18, 7, 3, 1, 0xffbd50)
        b(76 * s, 29, 18, 3, 8, 1, 0xffbd50)
      }
      b(0, 50, 0, 38, 18, 23, stone)
      b(0, 65, 0, 38, 6, 26, trim)
      b(0, 52, 12, 8, 8, 2, 0xffce4e)
      for (let i = 0; i < 4; i++) b(0, 71 + i * 4, 0, 37 - 7 * i, 4, 28 - 5 * i, roof)
    },
    -0.09
  )
}

function tower(color, h) {
  return sprite(118, 177, (b) => {
    b(0, 0, 0, 65, 14, 58, 0x151736)
    b(0, 12, 0, 65, 3, 58, color)
    b(0, 15, 0, 49, h, 42, 0x302760)
    for (let i = 0; i < h - 6; i += 9) {
      b(0, i + 19, 22, 41, 4, 2, i % 3 === 0 && i % 2 === 0 ? color : 0x7c79eb)
      b(25, i + 19, 0, 2, 4, 35, 0x1e96bc)
    }
    b(0, h + 14, 0, 53, 6, 46, 0x5a65b4)
    b(0, h + 20, 0, 53, 2, 46, color)
    b(-4, h + 22, 0, 32, 7, 27, 0x272553)
    b(-8, h + 29, 0, 2, 15, 2, 0x8377df)
    b(-8, h + 44, 0, 4, 3, 4, 0xff4975)
    b(-17, 12, 23, 3, h, 2, 0x1a2862)
    b(17, 12, 23, 3, h, 2, 0x1a2862)
    b(0, 1, 30, 18, 10, 3, 0x484aba)
  })
}

// Axiomoria's arithmetic blocks. Each monument carves one operator into a
// floating slab so the town reads as a street of sums from any angle.
const ops = {
  plus: ['00110', '00110', '11111', '11111', '00110', '00110'],
  minus: ['00000', '00000', '11111', '11111', '00000', '00000'],
  times: ['10001', '01010', '00100', '00100', '01010', '10001'],
  divide: ['00100', '00100', '00000', '11111', '00100', '00100'],
}
function numeral(symbol, tone) {
  const rows = ops[symbol]
  const lit = [0xffe066, 0x7ff6ff, 0xff9ce0, 0x9dff8a][tone]
  return sprite(
    106,
    130,
    (b) => {
      b(0, 0, 0, 26, 7, 22, 0x1b1c3e)
      b(0, 5, 0, 22, 2, 19, lit)
      b(0, 7, 0, 9, 34, 9, 0x3b3d78)
      for (let i = 0; i < 9; i++) b(0, 9 + i * 4, 4, 9, 1, 1, i % 2 ? 0x7773c0 : lit)
      for (let i = 0; i < 3; i++) b(-1, 12 + i * 9, 0, 12 - i * 3, 1, 10 - i * 2, 0x2a2b5c)
      b(0, 40, 0, 34, 5, 26, 0x2a2b5c)
      b(0, 43, 0, 34, 1, 26, lit)
      for (const z of [-1, 1]) {
        const s = z
        for (let r = 0; r < rows.length; r++)
          for (let c = 0; c < 5; c++)
            if (rows[r][c] === '1') b(0, 50 + (rows.length - r) * 7, s * 9, 8, 7, 8, lit)
      }
      b(0, 50, 0, 6, 5, 22, 0x33356c)
      for (let i = 0; i < 4; i++) b(0, 96 + i * 5, 0, 20 - i * 4, 2, 16 - i * 3, i % 2 ? lit : 0x7773c0)
      b(0, 30, 0, 4, 10, 4, 0xffffff)
    },
    -0.3
  )
}
function abacus() {
  return sprite(116, 150, (b) => {
    b(0, 0, 0, 52, 8, 40, 0x1b1c3e)
    b(0, 0, 0, 46, 4, 34, 0xffe066)
    for (const s of [-1, 1]) {
      b(s * 21, 4, 0, 5, 96, 6, 0x3b3d78)
      for (let i = 0; i < 6; i++) b(s * 21, 10 + i * 15, 3, 6, 2, 1, 0xffe066)
    }
    for (let r = 0; r < 6; r++) {
      b(0, 14 + r * 15, 0, 44, 2, 20, 0x5c5ca6)
      const beads = 2 + (r % 3)
      for (let i = 0; i < beads; i++)
        b(-16 + i * 11 + (r % 2) * 4, 16 + r * 15, 0, 8, 9, 14, [0xffe066, 0x7ff6ff, 0xff9ce0][r % 3])
      for (let i = 0; i < beads; i++) b(-16 + i * 11 + (r % 2) * 4, 16 + r * 15, 7, 8, 9, 1, 0x1b1c3e)
    }
    b(0, 100, 0, 56, 5, 44, 0x2a2b5c)
    b(0, 103, 0, 56, 1, 44, 0xffe066)
    for (const s of [-1, 1]) b(s * 18, 4, 0, 6, 96, 42, 0x2a2b5c)
  })
}
function fractionArch() {
  return sprite(108, 142, (b) => {
    for (const s of [-1, 1]) {
      b(s * 17, 0, 0, 9, 60, 30, 0x2a2b5c)
      b(s * 17, 4, 0, 9, 2, 30, 0x7ff6ff)
      b(s * 17, 54, 0, 11, 4, 32, 0x7773c0)
      b(s * 17, 58, 0, 13, 3, 34, 0x1b1c3e)
    }
    // numerator
    b(-3, 44, -8, 16, 5, 16, 0xff9ce0)
    b(-3, 49, -8, 4, 11, 16, 0xff9ce0)
    // vinculum
    b(0, 62, -8, 46, 4, 16, 0xffe066)
    b(0, 62, 7, 46, 4, 1, 0x1b1c3e)
    // denominator
    b(-3, 68, -8, 16, 5, 16, 0x7ff6ff)
    for (let i = 0; i < 5; i++) b(-3, 72 + i * 5, -8, i % 2 ? 16 : 12, 2, 16, 0x7ff6ff)
    b(-3, 92, -8, 16, 5, 16, 0x7ff6ff)
    for (let i = 0; i < 4; i++) b(0, 88 + i * 5, 0, 34 - i * 7, 5, 24 - i * 4, i % 2 ? 0xff9ce0 : 0x33356c)
  })
}
function cubeStack() {
  return sprite(110, 148, (b) => {
    for (let i = 0; i < 3; i++) b(0, i * 9, 0, 62 - i * 7, 9, 48 - i * 6, i % 2 ? 0x3b3d78 : 0x2a2b5c)
    b(0, 26, 0, 66, 4, 52, 0xffe066)
    const unit = 13
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3 - r; c++)
        for (let z = 0; z < 1; z++) {
          const x = (c - (2 - r) / 2) * unit
          b(x, 30 + r * unit, 0, unit - 1, unit - 1, 30 - r * 5, (r + c) % 2 ? 0x7ff6ff : 0x33356c)
          b(x, 30 + r * unit + unit - 4, 0, unit - 1, 3, 30 - r * 5, 0xffe066)
        }
    for (const s of [-1, 1]) b(s * 26, 30, 0, 3, 4, 4, 0xff9ce0)
  })
}
function shrine(gem) {
  return sprite(172, 155, (b) => {
    for (let i = 0; i < 4; i++) b(0, i * 4, 0, 114 - 8 * i, 4, 49 - i * 6, i % 2 ? 0x4c467b : 0x8278ad)
    for (const s of [-1, 1]) {
      b(37 * s, 15, 0, 16, 63, 18, 0x534476)
      b(37 * s, 20, 10, 3, 52, 3, gem)
      b(37 * s, 78, 0, 24, 6, 25, 0x8673a2)
      b(37 * s, 84, 0, 18, 5, 21, 0xd19257)
      b(37 * s, 89, 0, 12, 5, 15, 0xffda64)
      b(37 * s, 94, 0, 5, 12, 6, gem)
    }
    for (let i = -4; i <= 4; i++) {
      const width = 36 - 7 * Math.abs(i)
      b(0, 50 + i * 5, 0, width, 5, width, gem)
      b(-3, 50 + i * 5, width / 2, 3, 5, 2, 0xfff8e4)
    }
  })
}
function mill() {
  return sprite(148, 154, (b) => {
    for (let i = 0; i < 5; i++) b(0, i * 15, 0, 59 - i * 5, 15, 57 - i * 5, 0xfbc676)
    b(0, 0, 30, 17, 20, 3, 0x682c38)
    for (let i = 0; i < 7; i++) b(0, 75 + i * 5, 0, 53 - 7 * i, 5, 53 - 7 * i, 0xd14336)
    for (const s of [-1, 1]) {
      b(25 * s, 66, 33, 55, 6, 3, 0x572d37)
      b(0, 66 + s * 27, 33, 6, 31, 3, 0x572d37)
      for (let i = 0; i < 5; i++) {
        b(s * (20 + i * 7), 66 + s * 5, 35, 6, 14, 3, 0xfff1c1)
        b(s * -5, 66 + s * (20 + i * 7), 35, 14, 6, 3, 0xfff1c1)
      }
    }
    b(0, 62, 37, 13, 13, 9, 0xf39628)
  })
}
const terrain = [
  ['#66bd68', '#75cb69', '#8cd85c', '#94d759'],
  ['#65aa42', '#71b946', '#7bc047', '#87c548'],
  ['#222858', '#2e3369', '#353979', '#3b4383'],
  ['#aec9eb', '#c4e1f8', '#d8edff', '#e8f8ff'],
  ['#bca341', '#d3b142', '#e2c65a', '#eed565'],
  ['#154e4a', '#206448', '#2b784a', '#328e4c'],
  ['#322550', '#43295e', '#4e3075', '#573584'],
  ['#763547', '#8b3f42', '#a9493e', '#ba5133'],
]
const paths = ['#ffd880', '#ffce76', '#6768b2', '#86b5e7', '#f9da85', '#9ba551', '#8a5c99', '#d48342']

export function buildMap() {
  const ground = document.createElement('canvas'),
    pad = 512
  // Paint the base at half resolution. Scenery is placed at full resolution
  // and culled to the camera so mobile devices need no world-sized framebuffer.
  ground.width = mapSize.x / 2 + pad * 2
  ground.height = mapSize.y / 2 + pad * 2
  const ctx = ground.getContext('2d')
  ctx.translate(pad, pad)
  ctx.scale(0.5, 0.5)
  let seed = 8425
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const pick = (list) => list[Math.floor(rand() * list.length)]
  const objects = []
  const add = (sprite, x, y) => objects.push({ sprite, x, y })
  const trees = [tree(0), tree(1), tree(2)]
  const homes = [cottage(0xe14c33), cottage(0x3072b6), cottage(0x844499)]
  const blocks = [tower(0x52fff9, 84), tower(0xf658d8, 110), tower(0x8f74ff, 58)]
  const sums = [numeral('plus', 0), numeral('minus', 1), numeral('times', 2), numeral('divide', 3)]
  const ridge = [0x82b644, 0xe5feff, 0xf4832e].map((color, n) =>
    sprite(128, 120, (b) => {
      for (let i = 0; i < 7; i++) {
        b(0, i * 11, 0, 92 - 11 * i, 12, 68 - i * 8, i > 4 ? color : n === 2 ? 0x673843 : 0x53586c)
        b(0, i * 11 + 9, 0, 94 - 11 * i, 4, 70 - i * 8, color)
      }
    })
  )
  const crystal = [0x38e8fb, 0xcc69ff, 0xf75936].map((color) =>
    sprite(52, 71, (b) => {
      for (const s of [-1, 0, 1]) {
        const h = s === 0 ? 34 : 16
        b(s * 9, 0, 0, 8, h, 8, color)
        b(s * 9, h, 0, 5, 6, 5, color)
        b(s * 9, h + 6, 0, 3, 5, 3, 0xfdeaff)
      }
    })
  )
  const lamp = sprite(36, 54, (b) => {
    b(0, 0, 0, 4, 24, 4, 0x64343b)
    b(0, 20, 0, 8, 10, 8, 0xffdd6c)
    b(0, 29, 0, 11, 3, 10, 0xb64134)
    b(0, 32, 0, 6, 4, 6, 0xfb7440)
  })
  const wheat = sprite(88, 56, (b) => {
    for (let i = 0; i < 13; i++) {
      const x = i * 6 - 36
      for (const z of [-8, 0, 8]) {
        b(x, 0, z, 3, 10, 3, 0x996c32)
        b(x, 6, z, 4, 8 + rand() * 8, 4, pick([0xffcb31, 0xf7a11d, 0xffea77]))
      }
    }
  })
  for (let y = -1024; y < mapSize.y + 1024; y += 10) {
    const sea = Math.round(coast(y) / 6) * 6
    for (let x = sea; x < mapSize.x + 1024; x += 10) {
      const area = region(x, y)
      const hue = Math.cos(y / 32) + Math.sin(x / 26) + Math.sin((x - y) / 67)
      ctx.fillStyle =
        x - sea < 50
          ? '#f9db7c'
          : terrain[area][Math.min(3, Math.max(0, Math.round(1.5 + hue * 0.7 + rand() - 0.5)))]
      ctx.fillRect(x, y, 10, 10)
      if (area === 2) {
        // Axiomoria's floor is a counting lattice: fine grid, arithmetic glyphs.
        ctx.fillStyle = '#545596'
        if (x % 60 < 10) ctx.fillRect(x, y, 2, 10)
        if (y % 60 === 0) ctx.fillRect(x, y, 10, 2)
        if (x % 384 < 10 && y % 384 < 10) {
          ctx.fillStyle = '#ffe066'
          ctx.fillRect(x, y, 10, 10)
          ctx.fillStyle = '#25265a'
          ctx.fillRect(x + 4, y + 2, 2, 6)
          ctx.fillRect(x + 2, y + 4, 6, 2)
        } else if (rand() < 0.22) {
          const symbol = pick(['+', '−', '×', '÷', '=', '2', '3', '7'])
          ctx.fillStyle = rand() < 0.5 ? '#8d8cf0' : '#4b4b96'
          const cx = x + 4,
            cy = y + 4
          ctx.fillRect(cx, cy, 2, 2)
          if (symbol === '+') ctx.fillRect(cx + 2, cy - 2, 2, 6)
          if (symbol === '−') ctx.fillRect(cx + 2, cy, 6, 2)
          if (symbol === '×') ctx.fillRect(cx + 2, cy + 2, 2, 2)
          if (symbol === '÷') ctx.fillRect(cx + 3, cy + 4, 4, 2)
          if (symbol === '=') ctx.fillRect(cx + 2, cy + 1, 5, 1)
          if (symbol === '2') ctx.fillRect(cx + 1, cy + 1, 3, 3)
          if (symbol === '3') ctx.fillRect(cx + 1, cy + 2, 2, 3)
          if (symbol === '7') ctx.fillRect(cx + 2, cy, 4, 4)
        }
      } else if (rand() < 0.3) {
        ctx.fillStyle = terrain[area][rand() < 0.5 ? 3 : 0]
        ctx.fillRect(x + 2, y + 2, 2, 4)
        ctx.fillRect(x + 6, y, 2, 4)
        if (rand() < 0.13) {
          ctx.fillStyle = pick(['#fff7ae', '#ff9a61', '#ffdb59', '#fff'])
          ctx.fillRect(x, y, 4, 4)
        }
      }
    }
    for (const [dx, col] of [
      [0, '#ffffb2'],
      [-6, '#70efe4'],
      [-14, '#2ec5dc'],
      [-26, '#1badd9'],
      [-48, '#1489ce'],
    ]) {
      ctx.fillStyle = col
      ctx.fillRect(-1024, y, sea + dx + 1024, 10)
    }
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = pick(['#5eeaff', '#36acdc'])
      ctx.fillRect(Math.round(sea - 15 - rand() * 370), y + 2, Math.floor(rand() * 14) + 4, 2)
    }
  }
  const creatures = critters()
  const bush = sprite(43, 38, (b) => {
    b(0, 1, 0, 30, 9, 16, 0x186944)
    for (const x of [-9, 0, 9]) {
      b(x, 6, 0, 11, x ? 7 : 11, 14, 0x52af36)
      b(x, x ? 12 : 16, 0, 9, 3, 10, 0x9ace32)
      b(x, 10, 8, 3, 3, 3, 0xf3425f)
    }
  })
  const stone = sprite(44, 42, (b) => {
    b(-4, 0, 0, 19, 12, 16, 0x7d7897)
    b(-4, 11, 0, 14, 4, 11, 0xabb2c3)
    b(8, 0, 4, 10, 7, 9, 0x656884)
  })
  for (let y = -1024; y < mapSize.y + 1024; y += 4) {
    const x = Math.round(riverX(y) / 4) * 4
    for (const [r, c] of [
      [46, '#ffda7a'],
      [38, '#93f9ee'],
      [32, '#3ce0ed'],
      [26, '#2da8e5'],
    ]) {
      ctx.fillStyle = c
      ctx.fillRect(x - r, y, 2 * r, 4)
    }
    ctx.fillStyle = '#65e8ff'
    ctx.fillRect(x - 22 + Math.floor(rand() * 16) * 2, y, 10, 2)
  }
  for (const road of roads) {
    for (let i = 1; i < road.length; i++) {
      const a = road[i - 1],
        b = road[i]
      for (let n = 0; n < 20; n++) {
        const x = Math.round((a.x + ((b.x - a.x) * n) / 20) / 4) * 4,
          y = Math.round((a.y + ((b.y - a.y) * n) / 20) / 4) * 4
        ctx.fillStyle = Math.abs(x - riverX(y)) < 58 ? '#984e38' : paths[region(x, y)]
        ctx.fillRect(x - 22, y - 22, 44, 44)
        ctx.fillStyle = '#ffffff55'
        ctx.fillRect(x - 15, y + 10, 6, 4)
      }
    }
  }
  const routes = roads.flat()
  for (let n = 0; n < 3200; n++) {
    const x = rand() * mapSize.x,
      y = rand() * mapSize.y
    if (
      Math.abs(x - riverX(y)) < 53 ||
      x < coast(y) ||
      cities.some((c) => (c.x - x) ** 2 + (c.y - y) ** 2 < 52000)
    )
      continue
    add(n % 2 ? bush : stone, x, y)
  }
  for (let i = 0; i < 10000; i++) {
    const x = rand() * 5700,
      y = rand() * 4100 - 450
    if (
      Math.abs(x - riverX(y)) < 65 ||
      x < coast(y) + 38 ||
      cities.some((c) => Math.abs(c.x - x) < 215 && Math.abs(c.y - y) < 194)
    )
      continue
    const n = region(x, y)
    if (n === 2 || n === 4) continue
    if (routes.some((p) => Math.abs(p.x - x) < 62 && Math.abs(p.y - y) < 70)) continue
    const asset = [
      pick(trees),
      rand() < 0.28 ? ridge[0] : pick(trees),
      null,
      pick([ridge[1], crystal[0]]),
      null,
      pick([trees[1], trees[0]]),
      pick([crystal[1], trees[1]]),
      pick([ridge[2], crystal[2]]),
    ][n]
    add(asset, x, y)
  }
  for (const [i, stride] of [
    [2, 96],
    [4, 80],
  ]) {
    for (let x = 0; x < mapSize.x + 380; x += stride)
      for (let y = -300; y < mapSize.y + 270; y += stride) {
        if (
          Math.abs(x - riverX(y)) < 65 ||
          region(x, y) !== i ||
          x < coast(y) + 50 ||
          cities.some((c) => Math.abs(c.x - x) < 215 && Math.abs(c.y - y) < 194)
        )
          continue
        if (routes.some((p) => Math.abs(p.x - x) < 74 && Math.abs(p.y - y) < 74)) continue
        if (i === 2) {
          if (x % 384 && y % 384) add(pick(blocks), x, y)
        } else if (x % 400 && y % 400) {
          for (let dy = 0; dy < 60; dy += 22) add(wheat, x, y + dy)
        } else if (rand() < 0.5) add(pick(homes), x, y)
      }
  }
  const landmarks = [
    gate(false),
    gate(true),
    numeral('plus', 0),
    shrine(0x15f6ff),
    mill(),
    tree(0),
    shrine(0xd251ff),
    shrine(0xff4b23),
  ]
  // Little operator courtyards replace the plain city blocks around Axiomoria.
  cities.forEach(({ x, y }, i) => {
    ctx.fillStyle = paths[i]
    ctx.fillRect(x - 136, y - 82, 272, 166)
    for (let n = 0; n < 240; n++) {
      ctx.fillStyle = pick(['#fff4', '#35183422'])
      ctx.fillRect(x - 130 + Math.floor(rand() * 130) * 2, y - 80 + Math.floor(rand() * 80) * 2, 6, 4)
    }
    if (i === 2) {
      // Glass equation walls frame the plaza while blocks keep the tower skyline.
      for (const s of [-1, 1]) {
        ctx.fillStyle = '#6ffffb'
        ctx.fillRect(x + s * 118, y - 80, 4, 160)
        ctx.fillStyle = '#ffe066'
        ctx.fillRect(x + s * 118, y - 80, 4, 4)
        ctx.fillRect(x + s * 118, y + 76, 4, 4)
        for (let j = 0; j < 4; j++) add(blocks[j % 3], x + s * (80 + j * 69), y - 85)
      }
    }
    // Staggered flagstones, warm edge light, and a rune mosaic in the square.
    for (let row = -6; row < 6; row++)
      for (let col = -6; col < 6; col++) {
        const u = x + col * 22 + (row % 2) * 10,
          v = y + row * 14
        const worn = Math.sin(u * 29 + v * 3)
        ctx.fillStyle = worn > 0 ? '#fffcde25' : '#54182c0d'
        ctx.fillRect(u, v, 20, 12)
        ctx.fillStyle = '#22142e22'
        ctx.fillRect(u + 2, v + 12, 18, 2)
        ctx.fillRect(u + 20, v + 2, 2, 10)
        ctx.fillStyle = '#fff7da55'
        ctx.fillRect(u + 2, v, 12, 2)
      }
    for (let dx = -50; dx <= 50; dx += 2)
      for (let dy = -32; dy <= 32; dy += 2) {
        const d = Math.hypot(dx, dy * 1.5)
        const star = Math.abs(dx * dy) < 48 && Math.abs(dx) + Math.abs(dy * 1.5) < 32
        if (d >= 48) continue
        ctx.fillStyle =
          d > 45 || star ? '#fff0a880' : d > 40 || Math.abs(d - 34) < 1.4 ? '#67314944' : '#a3442e18'
        ctx.fillRect(x + dx, y + dy, 2, 2)
      }
    const stall = stallAt({ x, y })
    add(creatures.stall, stall.x, stall.y)
    add(bush, x - 90, y + 84)
    add(stone, x + 98, y + 102)
    add(bush, x + 110, y + 110)
    add(landmarks[i], x, y - 66)
    if (i === 2) {
      // Abacus and fraction arch bookend the plaza; counting blocks line the road.
      add(abacus(), x - 232, y + 30)
      add(fractionArch(), x + 236, y + 34)
      add(cubeStack(), x - 196, y - 116)
      add(cubeStack(), x + 198, y - 118)
      for (let n = 0; n < 4; n++) add(sums[n], x - 120 + n * 80, y + 130)
    }
    for (const s of [-1, 1]) {
      const edge = [trees[0], trees[1], crystal[0], crystal[0], wheat, trees[0], crystal[1], crystal[2]][i]
      if (i !== 2) add(i === 1 || i === 0 ? homes[i] : edge, x + s * 169, y - 86)
      add(i === 2 ? blocks[1] : i >= 5 ? edge : homes[i % 3], x + s * 177, y + 156)
      for (let n = -1; n <= 1; n++) add(edge, x + s * (128 + n * 30), y + 132 + rand() * 22)
      add(i === 2 ? sums[s > 0 ? 1 : 3] : edge, x + s * 119, y - 61)
      add(lamp, x + s * 55, y - 55)
      add(lamp, x + s * 55, y + 73)
      add(lamp, x + s * 128, y - 13)
    }
  })
  // Project each silhouette down and away from the sunlight onto the terrain.
  const shadows = new Map()
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.globalAlpha = 0.23
  for (const { sprite, x, y } of objects) {
    if (!shadows.has(sprite)) {
      const mask = document.createElement('canvas')
      mask.width = sprite.width
      mask.height = sprite.height
      const brush = mask.getContext('2d')
      brush.drawImage(sprite, 0, 0)
      brush.globalCompositeOperation = 'source-in'
      brush.fillStyle = '#1d1133'
      brush.fillRect(0, 0, mask.width, mask.height)
      shadows.set(sprite, mask)
    }
    ctx.save()
    ctx.translate(x, y)
    ctx.transform(1, 0, -0.47, -0.32, 0, 0)
    ctx.drawImage(shadows.get(sprite), -sprite.width / 2, 14 - sprite.height)
    ctx.restore()
  }
  ctx.restore()
  return { ground, pad, lamp, homes, ...creatures, objects: objects.sort((a, b) => a.y - b.y) }
}

function horse(step) {
  return sprite(
    76,
    65,
    (b) => {
      for (const s of [-1, 1])
        for (const z of [-4, 4]) {
          const x = s * 11 + step * s * Math.sign(z) * 3
          b(s * 11, 6, z, 5, 9, 4, 0x8b4029)
          b(x, 0, z, 4, 8, 4, 0xaf5930)
          b(x, 0, z, 5, 3, 5, 0x301d2c)
        }
      b(0, 12, 0, 32, 12, 13, 0xb7582d)
      b(0, 18, 0, 16, 7, 15, 0x5d2930)
      b(0, 15, 8, 10, 4, 1, 0xffab39)
      b(-18, 9, 0, 6, 14, 5, 0x5e2c2a)
      b(-20, 6, 0, 5, 9, 4, 0x421e22)
      b(14, 19, 0, 10, 13, 10, 0xce713c)
      b(18, 29, 0, 14, 10, 10, 0xbc623d)
      b(24, 26, 0, 7, 8, 9, 0xe29e6b)
      b(12, 26, 0, 6, 14, 11, 0x4f2628)
      b(15, 37, 3, 3, 6, 3, 0xb05c30)
      b(21, 32, 5, 3, 4, 1, 0x24162c)
      b(24, 27, 0, 2, 7, 11, 0x702838)
    },
    0.12
  )
}
function critters() {
  const rabbit = sprite(
    36,
    48,
    (b) => {
      b(0, 1, 0, 13, 9, 10, 0xead9ca)
      b(6, 6, 0, 9, 9, 9, 0xfff0de)
      b(8, 10, 5, 2, 2, 2, 0x111328)
      for (const z of [-3, 3]) b(4, 14, z, 3, 8, 3, 0xffcdca)
      b(-7, 6, 0, 5, 5, 5, 0xffffff)
    },
    0.1
  )
  const fox = sprite(
    46,
    42,
    (b) => {
      for (const x of [-5, 5]) b(x, 0, 0, 4, 6, 7, 0x462433)
      b(0, 4, 0, 16, 9, 9, 0xf5802d)
      b(-11, 7, 0, 9, 6, 6, 0xf26723)
      b(-16, 9, 0, 4, 5, 5, 0xffe2c4)
      b(7, 9, 0, 12, 10, 11, 0xf6752a)
      b(10, 11, 6, 2, 3, 1, 0x21132c)
      b(13, 8, 0, 6, 5, 9, 0xffefca)
      b(16, 11, 0, 2, 2, 5, 0x21132c)
      for (const z of [-3, 3]) b(4, 18, z, 4, 5, 3, 0x873323)
    },
    0.14
  )
  const merchant = sprite(48, 58, (b) => {
    for (const x of [-4, 4]) b(x, 0, 0, 5, 6, 6, 0x442331)
    b(0, 5, 0, 16, 12, 11, 0x22755a)
    b(0, 6, 0, 17, 2, 12, 0xf6b341)
    b(0, 17, 0, 15, 13, 13, 0xe69762)
    for (const x of [-3, 3]) b(x, 21, 7, 2, 3, 1, 0x392339)
    b(0, 15, 7, 11, 4, 3, 0xfff3d0)
    b(0, 26, 0, 18, 5, 16, 0xffc444)
    b(0, 30, 0, 14, 4, 12, 0xc45923)
    b(0, 27, 9, 4, 4, 2, 0x2cf3cb)
  })
  const stall = sprite(84, 84, (b) => {
    b(0, 0, 0, 48, 14, 21, 0xa64e33)
    b(0, 11, 0, 52, 4, 23, 0xe79748)
    for (const x of [-21, 21]) b(x, 10, -6, 4, 28, 5, 0x653233)
    for (let i = -4; i <= 4; i++) {
      const c = i % 2 ? 0xff4158 : 0xffecaf
      b(6 * i, 32, 0, 6, 9, 28, c)
      b(6 * i, 26, 13, 6, 11, 5, c)
    }
    for (let i = -2; i <= 2; i++) b(i * 7, 15, 4, 6, 6, 6, i % 2 ? 0xae52ff : 0x52eee8)
  })
  const guide = sprite(44, 57, (b) => {
    for (const s of [-1, 1]) {
      b(s * 4, 0, 0, 5, 6, 6, 0x5e3533)
      b(s * 9, 12, 0, 4, 7, 5, 0xe48741)
      b(s * 9, 9, 0, 4, 4, 5, 0xefaa67)
    }
    b(0, 4, 0, 17, 14, 13, 0x267674)
    b(0, 7, 0, 18, 3, 14, 0x724337)
    b(0, 15, 0, 18, 3, 15, 0xffc944)
    b(0, 18, 0, 15, 12, 13, 0xf5b673)
    b(0, 26, 0, 17, 6, 15, 0x692c27)
    for (const s of [-1, 1]) {
      b(s * 3, 21, 7, 2, 3, 1, 0x27182f)
      b(s * 8, 21, 3, 3, 7, 8, 0x8d4128)
    }
    b(0, 28, 0, 24, 2, 20, 0xc48a33)
    b(0, 30, 0, 15, 5, 14, 0xebac38)
    b(0, 31, 0, 16, 2, 15, 0xcd4234)
    b(-7, 32, 6, 3, 6, 3, 0xffefbf)
  })
  const keeper = sprite(48, 58, (b) => {
    for (const s of [-1, 1]) {
      b(s * 4, 0, 0, 6, 6, 7, 0x432638)
      b(s * 10, 8, 0, 5, 10, 7, 0xb56539)
      b(s * 10, 9, 0, 5.5, 3, 8, 0x422538)
    }
    b(0, 5, 0, 18, 13, 12, 0xf3cc90)
    b(0, 5, 6, 14, 11, 3, 0x873823)
    b(0, 18, 0, 16, 12, 14, 0xbc713d)
    b(0, 26, 0, 18, 5, 16, 0x361e35)
    b(0, 16, 7, 14, 5, 3, 0x401e30)
    for (const s of [-1, 1]) b(s * 3, 22, 7, 2, 3, 1, 0x211426)
    b(0, 28, 0, 19, 3, 17, 0xb93845)
    b(-1, 31, 0, 16, 3, 12, 0xee5351)
  })
  return { guide, keeper, rabbit, fox, merchant, stall, horses: [horse(0), horse(1), horse(-1)] }
}
