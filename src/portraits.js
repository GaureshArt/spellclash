export function portrait(name) {
  const detail = document.createElement('canvas')
  detail.width = 192
  detail.height = 256
  const c = detail.getContext('2d')
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const dark = '#28151b',
    umber = '#5c2e24',
    copper = '#a55730',
    brass = '#dd8941',
    light = '#ffca68',
    shine = '#fff0ad'
  function gradient(x, y, u, v, ...colors) {
    const g = c.createLinearGradient(x, y, u, v)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  const metal = gradient(22, 0, 163, 0, umber, light, copper, brass, umber, dark)
  const skin = gradient(54, 43, 135, 71, brass, light, brass, copper, umber)
  function path(d, color, stroke, width = 2) {
    const shape = new Path2D(d)
    if (color) {
      c.fillStyle = color
      c.fill(shape)
    }
    if (stroke) {
      c.lineWidth = width
      c.strokeStyle = stroke
      c.stroke(shape)
    }
  }
  function oval(x, y, w, h, color) {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill()
  }
  function line(d, color = dark, w = 2) {
    path(d, null, color, w)
  }
  const messi = name === 'Messi',
    jordan = name === 'Jordan',
    serena = name === 'Williams',
    sachin = name === 'Tendulkar'
  if (serena) {
    for (let i = 0; i < 32; i++) {
      const a = i * 2.4
      oval(75 + 40 * Math.cos(a), 68 + 47 * Math.sin(a), 22, 21, dark)
      oval(75 + 40 * Math.cos(a), 64 + 47 * Math.sin(a), 19, 19, umber)
    }
  }
  // Shoulders, jersey and cast folds.
  path(
    'M15 191 L20 145 Q23 132 42 126 L72 112 L73 87 H117 L121 112 L157 128 Q172 133 175 151 L182 191Z',
    metal,
    dark,
    5
  )
  path('M69 96 L68 115 L56 121 Q74 143 97 149 Q120 139 134 120 L119 113 L119 90Z', skin, umber, 3)
  path('M69 97 L120 94 L118 112 L95 136 L92 120Z', umber)
  path('M24 187 L30 148 Q32 134 51 130 L39 143Z M68 123 L89 145 L71 135Z', light)
  if (jordan || serena) {
    path(
      'M49 124 L64 117 Q94 168 126 116 L142 123 Q135 158 161 173 L161 192 H34 V173 Q59 154 49 124Z',
      jordan ? copper : umber,
      dark,
      4
    )
    line('M54 125 Q63 158 40 174 M139 126 Q134 156 155 175 M64 126 Q95 171 128 124', light, 4)
  }
  if (messi) {
    for (const x of [44, 77, 110, 143]) {
      path('M' + x + ' 132 l16 7 3 53 h-17Z', umber)
    }
    line('M62 119 Q92 167 128 119', dark, 9)
    line('M62 119 Q92 167 128 119', light, 4)
    for (let i = 0; i < 3; i++) line('M' + (28 + i * 3) + ' ' + (142 + i * 4) + ' l25 -13', dark, 3)
  }
  if (sachin) {
    path(
      'M64 109 L50 128 L67 154 L83 137 L97 154Z M123 109 L140 124 L127 153 L112 135 L97 154Z',
      light,
      umber,
      4
    )
    line('M97 155 V190', umber, 4)
    for (const y of [161, 176]) oval(102, y, 3, 3, light)
  }
  // Skull, ears, jaw and cheek planes.
  for (const x of [55, 135]) {
    oval(x, 74, 9, 16, umber)
    oval(x, 72, 7, 13, brass)
    oval(x, 73, 4, 8, umber)
  }
  const face = jordan
    ? 'M55 68 Q51 13 93 12 Q136 12 134 65 L130 87 L114 112 Q97 128 79 114 L60 91Z'
    : messi
      ? 'M57 44 Q89 10 134 42 L130 82 L121 108 L103 120 L79 116 L59 91Z'
      : serena
        ? 'M54 47 Q83 18 135 39 L134 74 Q129 105 107 115 Q93 121 80 114 L60 91Z'
        : 'M53 47 Q85 10 136 43 L134 83 Q126 109 106 117 L85 116 Q59 103 55 80Z'
  path(face, skin, dark, 4)
  path('M60 70 L68 80 L82 78 L68 88 L65 85Z M103 78 L124 73 L114 85Z', light)
  path('M129 56 L123 81 L108 89 L119 102 L132 79Z M63 84 L77 94 L77 103Z', umber)
  path('M64 49 Q80 35 113 44 L89 46 L84 53Z', light)
  if (jordan) {
    path('M59 47 Q67 8 104 17 Q76 17 67 44Z', light)
    oval(80, 25, 9, 3, shine)
    line('M72 49 Q93 43 115 49', copper, 1)
  } else if (messi) {
    path(
      'M56 73 L47 44 L51 31 L46 22 L58 25 L56 16 L70 18 Q88 3 114 13 L126 10 L125 18 Q148 23 133 68 L126 58 L124 38 Q86 51 65 40 L62 65Z',
      dark
    )
    for (let i = 0; i < 7; i++) line('M' + (57 + i * 9) + ' 33 q10 -4 18 -15', i % 3 ? copper : brass, 3)
    path('M58 69 L67 84 L80 94 L112 93 L125 80 L132 67 L128 100 L115 118 L97 125 L76 119 L60 100Z', dark)
    for (let i = 0; i < 14; i++)
      line('M' + (64 + i * 4.5) + ' ' + (94 + 14 * Math.sin(i * 0.24)) + ' l3 8', i % 2 ? umber : copper, 2)
  } else if (sachin) {
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4
      const x = 95 + Math.cos(a) * (i % 2 ? 42 : 26),
        y = 38 - Math.abs(Math.sin(a)) * 23
      oval(x, y, 10, 11, dark)
      line('M' + (x - 6) + ' ' + y + ' q2 -10 10 -6', i % 3 ? umber : brass, 2)
    }
    for (const x of [54, 134]) oval(x, 51, 6, 14, dark)
  } else {
    path('M49 62 Q29 2 92 8 Q151 3 140 62 L129 43 L64 45Z', dark)
    for (let i = 0; i < 8; i++) line('M' + (56 + i * 10) + ' 36 q1 -9 10 -20', copper, 2)
    path('M47 50 Q92 34 142 47 L141 32 Q101 18 47 34Z', metal, dark, 3)
    line('M50 36 Q93 21 138 34', light, 3)
    for (const x of [53, 136]) oval(x, 88, 4, 6, shine)
  }
  // Facial features are set pixel by pixel after shading the larger planes.
  // Sporting equipment in front of the bust, cast in the same alloy.
  if (messi || jordan) {
    const x = messi ? 36 : 154,
      y = 155
    c.save()
    c.translate(x, y)
    oval(0, 0, 35, 35, dark)
    const sheen = c.createRadialGradient(-13, -15, 1, 0, 0, 33)
    sheen.addColorStop(0, shine)
    sheen.addColorStop(0.5, brass)
    sheen.addColorStop(1, umber)
    oval(0, 0, 32, 32, sheen)
    if (messi) {
      path('M0 -14 L14 -4 L9 12 L-9 12 L-14 -4Z', dark)
      for (let i = 0; i < 5; i++) {
        path('M-8 -32 L0 -24 L8 -32Z', dark)
        line('M0 -26 V-12')
        c.rotate((Math.PI * 2) / 5)
      }
    } else {
      c.rotate(-0.35)
      line('M-32 0 H32 M0 -32 V32 M-13 -30 Q-31 0 -13 30 M13 -30 Q31 0 13 30', dark, 3)
    }
    c.restore()
  } else if (serena) {
    c.save()
    c.translate(151, 118)
    c.rotate(0.35)
    line('M0 32 V77', dark, 10)
    line('M0 32 V77', light, 5)
    oval(0, 0, 28, 39, dark)
    oval(0, 0, 25, 36, light)
    oval(0, 0, 21, 32, umber)
    c.beginPath()
    c.ellipse(0, 0, 21, 32, 0, 0, Math.PI * 2)
    c.clip()
    for (let n = -30; n <= 30; n += 6) {
      line('M' + n + ' -32 v64', brass, 1.5)
      line('M-22 ' + n + ' h44', brass, 1.5)
    }
    c.restore()
  } else {
    path('M140 181 L146 151 L141 138 L162 47 L188 53 L166 145 L155 154 L149 184Z', light, dark, 4)
    path('M181 54 L161 139 L148 147 L169 51Z', copper)
    line('M153 94 L174 99 M151 102 L172 107', umber, 5)
    for (let i = 0; i < 4; i++) oval(145, 158 + i * 7, 14, 4, metal)
  }
  path('M21 189 H171 L184 197 V226 L189 232 H3 L8 226 V197Z', '#122036', dark, 3)
  path('M8 196 L19 187 H173 L184 196Z M8 225 H184 V229 H8Z', metal)
  const sprite = document.createElement('canvas')
  sprite.width = 96
  sprite.height = 128
  const pixels = sprite.getContext('2d')
  // Snap the casting to a 48x64 grid. Each cell is a single opaque palette
  // colour, including the outer contour. Reserve single pixels for fine cuts.
  const palette = [dark, umber, copper, brass, light, shine, '#122036']
  const levels = palette.map((hex) => parseInt(hex.slice(1, 3), 16))
  const source = c.getImageData(0, 0, 192, 256).data
  function rect(x, y, w, h, color) {
    pixels.fillStyle = color
    pixels.fillRect(x, y, w, h)
  }
  for (let y = 0; y < 128; y += 2)
    for (let x = 0; x < 96; x += 2) {
      let red = 0,
        coverage = 0
      for (let dy = 0; dy < 4; dy++)
        for (let dx = 0; dx < 4; dx++) {
          const i = ((y * 2 + dy) * 192 + x * 2 + dx) * 4
          red += source[i] * source[i + 3]
          coverage += source[i + 3]
        }
      if (coverage < 1900) continue
      red /= coverage
      const color = levels.reduce(
        (best, level, i) => (Math.abs(red - level) < Math.abs(red - levels[best]) ? i : best),
        0
      )
      rect(x, y, 2, 2, palette[color])
    }
  const ink = { D: dark, B: umber, C: copper, G: brass, L: light, W: shine }
  function stamp(x, y, rows, dir = 1) {
    rows.forEach((row, j) =>
      [...row].forEach((key, i) => {
        if (ink[key]) rect(x + i * dir, y + j, 1, 1, ink[key])
      })
    )
  }
  for (const side of [-1, 1]) {
    const x = side < 0 ? 44 : 50
    const brow = serena
      ? ['....DDDDD....', '..DDDDDDDDD..', '.DDD.....DDD.', 'DD.........D.']
      : sachin
        ? ['..DDDDDDD....', 'DDDDDDDDDDD..', 'DDD......DDD.', '.............']
        : jordan
          ? ['......DDDD...', '...DDDDDDDDD.', 'DDDDDD...DDD.', 'DDD..........']
          : ['....DDDDDDDD.', '..DDDDDDDDDDD', 'DDDDDD.......', 'DDD..........']
    stamp(x, 26, brow, side)
    stamp(
      x,
      30,
      serena
        ? [
            '..BBBBBBBB...',
            '.DDDDDDDDDDDD',
            'DLLDDDDLLLDD.',
            '.LWDDDDLLD...',
            '..BDDDDDD....',
            '...CCCCC.....',
          ]
        : sachin
          ? [
              '..BBBBBBB....',
              '.DDDDDDDDD...',
              'BLLDDDLLLLDB.',
              '.LLDDDLLDB...',
              '..BBBBBB.....',
              '.............',
            ]
          : [
              '...BBBBBBB...',
              '..DDDDDDDDD..',
              '.LWLDDDLLLDB.',
              'BLLLDDDLLDB..',
              '..BBBBBBB....',
              '....CCC......',
            ],
      side
    )
    stamp(x + 4 * side, 31, ['DDDD', 'DWDD', 'DDDD', 'DDD.'], side)
  }
  if (messi) {
    stamp(42, 33, [
      '....LLG....',
      '....LLG....',
      '....LLG....',
      '...LLLG....',
      '...LLLG....',
      '..LLLLG....',
      '.GLLLWWG...',
      'CBBGGGGCB..',
      'BDBBCCCBBB.',
      '...BBBB....',
    ])
    stamp(38, 45, [
      '..DDDDDDDDDDDDDDD..',
      '.DDDDDCCCGCCCCDDDD.',
      'DDCCGGGGGGGGGGGCCD.',
      '..BBBBBBBBBBBBBBB..',
      '.....CCGGGGGCC.....',
    ])
  } else if (jordan) {
    stamp(40, 34, [
      '......LLG......',
      '......LLG......',
      '.....LLGG......',
      '....LLGGGC.....',
      '..GLLLGGGGGC...',
      '.GCCGGGGGGCCC..',
      'BDDDCCGGCCDDDB.',
      '..BBBBBBBBBB...',
    ])
    stamp(38, 44, [
      '....DDDDDDDDDD.....',
      '..DDDDDDDDDDDDDD...',
      '.DDDCCCCCCCCCCDDD..',
      '..CCGGGGGGGGGGCC...',
      '.BBBBBBBBBBBBBBBB..',
      '...CCGGGGGGGGCC....',
      '.....CCCLLLCC......',
    ])
    rect(43, 56, 9, 2, umber)
  } else {
    stamp(41, 35, [
      '.....LLG.....',
      '....LLLG.....',
      '....LLLG.....',
      '..GLLGGGGC...',
      '.GCCGGGGGCC..',
      'BDDCCGGCCDDD.',
      '..BBBBBBBB...',
    ])
    stamp(
      37,
      45,
      serena
        ? [
            'BB....BBBBBBBBB....BB',
            '.BBBBBBBBBBBBBBBBBBB.',
            '..DLLLLLLLLLLLLLLLD..',
            '...DWWWWWWWWWWWWWD...',
            '....BWWWWWWWWWWWB....',
            '.....BBBBBBBBBBB.....',
            '......CCGGGGGCC......',
            '........CCCCC........',
          ]
        : [
            'BB.................BB',
            '.BBBBBBBBBBBBBBBBBBB.',
            '..DWWWWWWWWWWWWWWWD..',
            '...DLLLLLLLLLLLLLD...',
            '....BBBBBBBBBBBBB....',
            '......CCGGGGGCC......',
          ]
    )
  }
  if (messi || jordan) {
    const digits = {
      0: ['1111', '1001', '1001', '1001', '1001', '1001', '1111'],
      1: ['0010', '0110', '0010', '0010', '0010', '0010', '0111'],
      2: ['1111', '0001', '0001', '1111', '1000', '1000', '1111'],
      3: ['1111', '0001', '0001', '0111', '0001', '0001', '1111'],
    }
    const jersey = messi ? [1, 0] : [2, 3]
    jersey.forEach((number, i) => {
      const x = 39 + i * 10
      rect(x - 1, 77, 10, 16, dark)
      digits[number].forEach((row, j) =>
        [...row].forEach((bit, k) => {
          if (bit === '1') rect(x + 2 * k, 78 + 2 * j, 2, 2, light)
        })
      )
    })
  }
  rect(5, 99, 86, 13, '#122036')
  for (const x of [10, 84]) {
    rect(x, 105, 2, 2, brass)
    rect(x, 105, 1, 1, shine)
  }
  // Five bits per row, with two blank columns between engraved capitals.
  const glyphs = {
    A: [14, 17, 17, 31, 17, 17, 17],
    D: [30, 17, 17, 17, 17, 17, 30],
    E: [31, 16, 16, 30, 16, 16, 31],
    I: [31, 4, 4, 4, 4, 4, 31],
    J: [7, 2, 2, 2, 2, 18, 12],
    K: [17, 18, 20, 24, 20, 18, 17],
    L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17],
    N: [17, 25, 25, 21, 19, 19, 17],
    O: [14, 17, 17, 17, 17, 17, 14],
    R: [30, 17, 17, 30, 20, 18, 17],
    S: [15, 16, 16, 14, 1, 1, 30],
    T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14],
    W: [17, 17, 17, 21, 21, 21, 10],
  }
  const start = 49 - Math.floor((name.length * 7) / 2)
  for (const [i, letter] of [...name.toUpperCase()].entries()) {
    glyphs[letter].forEach((row, y) => {
      for (let x = 0; x < 5; x++) if (row & (16 >> x)) rect(start + i * 7 + x, 102 + y, 1, 1, shine)
    })
  }
  return sprite
}
