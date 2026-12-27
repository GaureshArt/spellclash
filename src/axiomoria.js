// Axiomoria's district is modelled as real geometry and rendered once with
// Three.js' WebGL renderer. The camera reproduces the tilt used by the voxel
// sprite renderer (src/voxel.js) so the live 3D buildings sit in the same
// projection as the rest of the pixel-art world and can be depth-sorted as
// ordinary scene objects.
import {
  AmbientLight,
  BoxGeometry,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshLambertMaterial,
  OrthographicCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three'

// One WebGL pixel per world unit keeps the district on the game's pixel grid.
const tilt = 0.235
const cos = Math.cos(tilt)
const sin = Math.sin(tilt)
const base = 14 // sprites leave this much ground below their anchor

// Five-by-seven pixel glyphs, drawn as extruded blocks so signs stand proud of
// the facades instead of being painted flat.
const font = {
  0: ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  3: ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  x: ['00000', '10001', '01010', '00100', '01010', '10001', '00000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
}

const geometries = new Map()
const materials = new Map()
const cube = () => {
  if (!geometries.has('cube')) geometries.set('cube', new BoxGeometry(1, 1, 1))
  return geometries.get('cube')
}
const shade = (color) => {
  if (!materials.has(color)) materials.set(color, new MeshLambertMaterial({ color }))
  return materials.get(color)
}

// Boxes are positioned by their bottom centre, matching src/voxel.js.
function block(parent, x, y, z, w, h, d, color) {
  const mesh = new Mesh(cube(), shade(color))
  mesh.position.set(x, y + h / 2, z)
  mesh.scale.set(w, h, d)
  parent.add(mesh)
  return mesh
}

// Lays a pixel glyph run onto a face at z = 0, centred on x.
function lettering(parent, text, x, y, z, cell, depth, color, backing) {
  const width = (text.length * 6 - 1) * cell
  if (backing) block(parent, x, y - cell, z - depth / 2 - 1, width + cell * 2, cell * 9, depth, backing)
  text.split('').forEach((glyph, index) => {
    const rows = font[glyph] || font[' ']
    const left = x - width / 2 + index * cell * 6
    rows.forEach((row, rowIndex) =>
      row.split('').forEach((on, col) => {
        if (on === '1')
          block(
            parent,
            left + col * cell + cell / 2,
            y + (rows.length - 1 - rowIndex) * cell,
            z,
            cell,
            cell,
            depth,
            color
          )
      })
    )
  })
  return width
}

function tower({ w, h, d, body, trim, roof, glyphs }) {
  const group = new Group()
  block(group, 0, 0, 0, w + 12, 6, d + 12, 0x1b1c3e)
  block(group, 0, 4, 0, w + 8, 3, d + 8, trim)
  block(group, 0, 7, 0, w, h, d, body)
  // Pilasters and floor bands give the facade real relief under the lamplight.
  for (let i = 1; i < 5; i++) block(group, 0, 7 + (h / 5) * i, d / 2 + 0.6, w + 1, 2, 2, trim)
  for (const s of [-1, 1]) {
    block(group, (s * w) / 2 + 1.5, 7, 0, 4, h, d + 4, trim)
    block(group, (s * w) / 2 - 6, 7 + h - 22, d / 2 + 2, 9, 13, 3, 0x161735)
    block(group, (s * w) / 2 - 6, 7 + h - 22, d / 2 + 3.6, 9, 2, 2, 0x7ff6ff)
  }
  block(group, 0, 7 + h, 0, w + 6, 4, d + 6, roof)
  block(group, 0, 7 + h + 4, 0, w - 6, 5, d - 4, 0x272553)
  for (let i = 0; i < 3; i++) block(group, 0, 7 + h + 9 + i * 5, 0, w - 10 - i * 8, 3, d - 10, trim)
  block(group, 0, 7 + h + 24, 0, 5, 20, 5, 0xffe066)
  block(group, 0, 7 + h + 42, 0, 3, 6, 3, 0xffffff)
  glyphs(group, w, h, d)
  return group
}

function equationTower(text, { body, trim, roof, accent, w = 96, h = 132, d = 54 }) {
  return tower({
    w,
    h,
    d,
    body,
    trim,
    roof,
    glyphs: (group) => {
      // The equation spans the plaza-facing wall, framed by a lit panel.
      block(group, 0, 34, d / 2 + 1.6, 74, 26, 2, 0x10112b)
      block(group, 0, 34, d / 2 + 2.8, 78, 2, 2, accent)
      block(group, 0, 58, d / 2 + 2.8, 78, 2, 2, accent)
      lettering(group, text, 0, 39, d / 2 + 3.4, 3.1, 2, accent)
      block(group, 0, 70, d / 2 + 1.6, 66, 18, 2, 0x10112b)
      lettering(group, text, 0, 74, d / 2 + 3, 1.9, 2, 0x9ff7ff)
    },
  })
}

function obelisk(symbol, color) {
  const group = new Group()
  block(group, 0, 0, 0, 34, 8, 30, 0x1b1c3e)
  block(group, 0, 6, 0, 30, 3, 26, color)
  block(group, 0, 9, 0, 15, 46, 15, 0x3b3d78)
  for (let i = 0; i < 8; i++) block(group, 0, 12 + i * 5, 7.7, 15, 1, 1, i % 2 ? 0x7773c0 : color)
  block(group, 0, 55, 0, 24, 5, 22, 0x2a2b5c)
  lettering(group, symbol, 0, 64, 8, 3.2, 3, color)
  lettering(group, symbol, 0, 64, -8, 3.2, 3, color)
  block(group, 0, 55, 0, 5, 20, 5, 0x33356c)
  return group
}

function abacus() {
  const group = new Group()
  block(group, 0, 0, 0, 62, 9, 44, 0x1b1c3e)
  block(group, 0, 6, 0, 56, 4, 38, 0xffe066)
  for (const s of [-1, 1]) block(group, s * 25, 9, 0, 6, 96, 40, 0x2a2b5c)
  const rod = new CylinderGeometry(0.9, 0.9, 44, 6)
  for (let r = 0; r < 6; r++) {
    const bar = new Mesh(rod, shade(0x5c5ca6))
    bar.rotation.z = Math.PI / 2
    bar.position.set(0, 20 + r * 14, 0)
    group.add(bar)
    const beads = 2 + (r % 3)
    for (let i = 0; i < beads; i++) {
      const color = [0xffe066, 0x7ff6ff, 0xff9ce0][r % 3]
      block(group, -16 + i * 11 + (r % 2) * 4, 16.5 + r * 14, 0, 9, 9, 15, color)
    }
  }
  block(group, 0, 105, 0, 64, 6, 46, 0x2a2b5c)
  block(group, 0, 108, 0, 64, 2, 46, 0xffe066)
  return group
}

function fractionArch() {
  const group = new Group()
  for (const s of [-1, 1]) {
    block(group, s * 22, 0, 0, 10, 62, 32, 0x2a2b5c)
    block(group, s * 22, 4, 0, 10, 2, 32, 0x7ff6ff)
    block(group, s * 22, 58, 0, 12, 4, 34, 0x7773c0)
  }
  // Numerator, vinculum and denominator, read as one standing fraction.
  block(group, 0, 46, 6, 50, 4, 6, 0x10112b)
  lettering(group, '3', -9, 52, 6, 3, 4, 0xff9ce0)
  block(group, 0, 44, 6, 44, 3, 8, 0xffe066)
  lettering(group, '4', -9, 34, 6, 3, 4, 0x7ff6ff)
  block(group, 0, 60, 0, 40, 4, 28, 0xff9ce0)
  return group
}

function cubeStack() {
  const group = new Group()
  block(group, 0, 0, 0, 66, 8, 52, 0x1b1c3e)
  block(group, 0, 5, 0, 70, 4, 56, 0xffe066)
  const unit = 14
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 3 - row; col++) {
      const x = (col - (2 - row) / 2) * unit
      block(
        group,
        x,
        9 + row * unit,
        0,
        unit - 1,
        unit - 1,
        28 - row * 4,
        (row + col) % 2 ? 0x7ff6ff : 0x33356c
      )
      block(group, x, 9 + row * unit + unit - 4, 0, unit - 1, 3, 28 - row * 4, 0xffe066)
    }
  lettering(group, '3x3=9', 0, 62, 10, 1.8, 2, 0xffe066)
  return group
}

function percentGate() {
  const group = new Group()
  for (const s of [-1, 1]) block(group, s * 34, 0, 0, 14, 74, 26, 0x2a2b5c)
  block(group, 0, 74, 0, 88, 12, 26, 0x2a2b5c)
  block(group, 0, 86, 0, 92, 4, 28, 0xff9ce0)
  lettering(group, '50%', 0, 56, 9, 2.6, 3, 0xffe066, 0x10112b)
  lettering(group, '80=40', 0, 30, 9, 2.2, 3, 0x7ff6ff, 0x10112b)
  block(group, 0, 96, 0, 60, 5, 20, 0x33356c)
  return group
}

function pieDial() {
  const group = new Group()
  block(group, 0, 0, 0, 46, 9, 30, 0x1b1c3e)
  block(group, 0, 6, 0, 40, 4, 26, 0x7ff6ff)
  block(group, 0, 9, 0, 10, 54, 10, 0x3b3d78)
  // A quarter-turn dial: four wedges read as 1/4 of a circle in pixel steps.
  for (let i = 0; i < 4; i++) {
    const lit = i === 0
    for (let step = 0; step < 7; step++) {
      const width = 7 - step
      block(group, (i % 2 ? -1 : 1) * (step + 2), 50 - step * 2, 0, width, 2, 12, lit ? 0xffe066 : 0x33356c)
    }
  }
  block(group, 0, 60, 0, 22, 2, 14, 0x7773c0)
  return group
}

function supported() {
  try {
    const probe = document.createElement('canvas')
    return !!(probe.getContext('webgl2') || probe.getContext('webgl'))
  } catch {
    return false
  }
}

// Renders every model through the same tilted orthographic projection as the
// voxel sprites. One shared WebGL context is reused per model to stay well
// inside the browser's context limit, and each result is copied into its own
// canvas so the scene can depth-sort it like any other sprite.
function renderAll(parts) {
  let renderer
  try {
    renderer = new WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true })
  } catch {
    return null
  }
  renderer.setPixelRatio(1)
  renderer.setClearAlpha(0)
  const scene = new Scene()
  scene.add(new AmbientLight(0xffffff, 1.5))
  const key = new DirectionalLight(0xfff3d0, 2.1)
  key.position.set(-0.55, 1, 0.8)
  scene.add(key)
  const fill = new DirectionalLight(0x9fb4ff, 0.9)
  fill.position.set(0.8, 0.35, -0.6)
  scene.add(fill)
  const out = []
  for (const part of parts) {
    const [w, h] = part.size
    renderer.setSize(w, h, false)
    const model = part.build()
    scene.add(model)
    const camera = new OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 1, 4000)
    // Lift the target so the model's base lands `base` pixels above the bottom.
    // Screen height of a point is cos * (plateau - anchor.y), so solving for
    // -h/2 + base gives the target the camera must look at.
    const anchor = new Vector3(0, (h / 2 - base) / cos, 0)
    camera.up.set(0, cos, -sin)
    camera.position.copy(anchor).addScaledVector(new Vector3(0, sin, cos), 1200)
    camera.lookAt(anchor)
    renderer.render(scene, camera)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    canvas.getContext('2d').drawImage(renderer.domElement, 0, 0)
    scene.remove(model)
    out.push({ canvas, x: part.x, y: part.y })
  }
  renderer.dispose()
  return out
}

// The Axiomoria set: equations and operators standing in the plaza as solid
// geometry. Offsets are relative to the town centre, matching the layout slots
// used for every other city in src/landscape.js.
export function axiomoria() {
  if (!supported()) return null
  const parts = [
    {
      x: 0,
      y: -66,
      size: [126, 214],
      build: () =>
        equationTower('2+3=5', {
          body: 0x33356c,
          trim: 0x7773c0,
          roof: 0xffe066,
          accent: 0xffe066,
          w: 96,
          h: 132,
        }),
    },
    {
      x: -169,
      y: -86,
      size: [112, 196],
      build: () =>
        equationTower('6x7=42', {
          body: 0x2f3a63,
          trim: 0x6f8bd8,
          roof: 0x7ff6ff,
          accent: 0x7ff6ff,
          w: 88,
          h: 118,
          d: 50,
        }),
    },
    {
      x: 169,
      y: -86,
      size: [112, 196],
      build: () =>
        equationTower('9/3=3', {
          body: 0x3d3363,
          trim: 0x8f7fd8,
          roof: 0xff9ce0,
          accent: 0xff9ce0,
          w: 88,
          h: 118,
          d: 50,
        }),
    },
    {
      x: -232,
      y: 30,
      size: [86, 150],
      build: abacus,
    },
    {
      x: 236,
      y: 34,
      size: [78, 126],
      build: fractionArch,
    },
    {
      x: -196,
      y: -116,
      size: [88, 118],
      build: cubeStack,
    },
    {
      x: 198,
      y: -118,
      size: [88, 118],
      build: cubeStack,
    },
    {
      x: 0,
      y: 128,
      size: [100, 132],
      build: percentGate,
    },
    {
      x: -84,
      y: 142,
      size: [64, 96],
      build: () => obelisk('+', 0xffe066),
    },
    {
      x: 84,
      y: 142,
      size: [64, 96],
      build: () => obelisk('x', 0x7ff6ff),
    },
    {
      x: -150,
      y: 148,
      size: [64, 96],
      build: () => obelisk('-', 0xff9ce0),
    },
    {
      x: 150,
      y: 148,
      size: [64, 96],
      build: () => obelisk('/', 0x9dff8a),
    },
    {
      x: -252,
      y: -58,
      size: [70, 104],
      build: pieDial,
    },
  ]
  return renderAll(parts)
}
