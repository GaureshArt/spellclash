import { Group, Vector3 } from 'three'

// Orthographic voxel renderer. Cache the static landscape's color and depth
// buffers, then scan-convert only moving parts at the game's pixel resolution.
const faces = [
  [0, 4, 6, 2],
  [1, 3, 7, 5],
  [0, 1, 5, 4],
  [2, 6, 7, 3],
  [0, 2, 3, 1],
  [4, 5, 7, 6],
]
const shading = [0.68, 0.83, 0.55, 1.2, 0.78, 1]
const colors = new Map()

function tint(rgb, k) {
  const tone = (x) => Math.min(255, Math.round(x * k))
  return (255 << 24) | (tone(rgb & 255) << 16) | (tone((rgb >> 8) & 255) << 8) | tone(rgb >> 16)
}

export function part(parent, x = 0, y = 0, z = 0) {
  const node = new Group()
  node.position.set(x, y, z)
  node.boxes = []
  parent?.add(node)
  return node
}

// Boxes are positioned by their bottom center.
export function box(node, x, y, z, w, h, d, color) {
  if (!colors.has(color))
    colors.set(
      color,
      shading.map((k) => tint(color, k))
    )
  node.boxes.push({ x, y, z, w, h, d, colors: colors.get(color) })
}

export function renderer(canvas) {
  const ctx = canvas.getContext('2d')
  let w, h, image, pixels, depth, background, ground
  const points = Array.from({ length: 8 }, () => new Vector3())
  const tilt = 0.235
  const sin = Math.sin(tilt),
    cos = Math.cos(tilt)
  function project(v) {
    return v.set(v.x, h - v.y * cos + v.z * sin, v.y * sin + v.z * cos)
  }
  function face(index, color, mirror) {
    const f = faces[index],
      a = points[f[0]],
      b = points[f[1]],
      d = points[f[3]]
    const ux = b.x - a.x,
      uy = b.y - a.y,
      uz = b.z - a.z
    const vx = d.x - a.x,
      vy = d.y - a.y,
      vz = d.z - a.z
    const det = ux * vy - uy * vx
    if (det * mirror >= -0.0001) return
    const dx = (uz * vy - vz * uy) / det,
      dy = (ux * vz - vx * uz) / det
    const start = Math.max(0, Math.ceil(a.y + Math.min(0, uy) + Math.min(0, vy)))
    const end = Math.min(h, Math.ceil(a.y + Math.max(0, uy) + Math.max(0, vy)))
    for (let y = start; y < end; y++) {
      let min = Infinity,
        max = -Infinity
      for (let i = 0; i < 4; i++) {
        const p = points[f[i]],
          q = points[f[(i + 1) % 4]]
        if (p.y <= y !== q.y <= y) {
          const x = p.x + ((q.x - p.x) * (y - p.y)) / (q.y - p.y)
          min = Math.min(min, x)
          max = Math.max(max, x)
        }
      }
      const left = Math.max(0, Math.ceil(min)),
        right = Math.min(w, Math.ceil(max))
      let z = a.z + (y - a.y) * dy + (left - a.x) * dx
      for (let i = y * w + left; i < y * w + right; i++, z += dx) {
        if (z >= depth[i]) {
          depth[i] = z
          pixels[i] = color
        }
      }
    }
  }
  function draw(model) {
    model.updateMatrixWorld()
    model.traverseVisible((node) => {
      const mirror = Math.sign(node.matrixWorld.determinant())
      for (const b of node.boxes) {
        for (let i = 0; i < 8; i++) {
          const v = points[i].set(
            b.x + (i & 1 ? 0.5 : -0.5) * b.w,
            b.y + (i & 2 ? b.h : 0),
            b.z + (i & 4 ? 0.5 : -0.5) * b.d
          )
          project(v.applyMatrix4(node.matrixWorld))
        }
        for (let i = 0; i < 6; i++) face(i, b.colors[i], mirror)
      }
    })
  }

  return {
    project,
    cos,
    draw,
    resize(width, height, terrain) {
      canvas.width = w = width
      canvas.height = h = height
      image = ctx.createImageData(w, h)
      pixels = new Uint32Array(image.data.buffer)
      depth = new Float32Array(pixels.length).fill(-Infinity)
      draw(terrain)
      background = pixels.slice()
      ground = depth.slice()
    },
    clear() {
      pixels.set(background)
      depth.set(ground)
    },
    paint() {
      ctx.putImageData(image, 0, 0)
    },
  }
}
