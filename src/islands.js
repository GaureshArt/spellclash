import { part, box } from './voxel.js'

export function island(parent, side, length, seed) {
  const land = part(parent)
  let state = seed
  const rand = () => (state = (state * 16807) % 2147483647) / 2147483647
  const pick = (list) => list[Math.floor(rand() * list.length)]
  function cube(x, y, z, w, h, d, c) {
    box(land, x * side, y, z, w, h, d, c)
  }
  const greens = [0x86bc30, 0x76b92a, 0x99ce30, 0x66aa27, 0x73bd30]
  const grass = [0x76bb24, 0x9ecf20, 0x48982c, 0xb2de31, 0x63a821]
  const dirt = [0x7e4747, 0x663945, 0x8b5044, 0x573243, 0x573347, 0x924939]
  const rocks = [0x3a3051, 0x242442, 0x514062, 0x393051, 0x292142, 0x302843]
  for (let col = -2; col < length / 8; col++) {
    const x = col * 8
    const edge = Math.max(0, col - Math.floor(length / 8) + 4)
    const front = Math.round(32 + Math.cos(0.64 * col) * 5 + rand() * 5 - edge * edge * 2.8)
    const back = -32 + Math.round(Math.sin(col) * 6 + edge * 2.4)
    const z = (front + back) / 2,
      depth = front - back
    const turf = Math.ceil(rand() * 4) + 3
    cube(x, -turf, z, 8, turf, depth, pick(greens))
    cube(x, -turf - 2, z, 8, 2, depth, 0x25633c)
    for (let y = -turf - 2; y > -135;) {
      const h = Math.ceil(rand() * 7) + 5
      const offset = Math.round(rand() * 4)
      const c = pick(y > -23 ? dirt : rocks)
      const shift = Math.floor(-y / 15) * Math.max(0, edge - 1) * 3.4
      cube(x - shift, y - h, z - offset - 1, 9, h, depth + 1, c)
      cube(x - shift - 2, y - h + 2, front - offset, 3, 3, 1, pick(y > -21 ? dirt : rocks))
      y -= h
    }
    for (let dx = -3; dx < 4; dx += 2) {
      cube(x + dx, -1, front, 2, rand() * 0.5 + 1, 1, 0xb6eb33)
      if (rand() < 0.65) cube(x + dx, -turf - rand() * 3, front + 0.2, 2, 3 + rand() * 3, 1, 0x40952d)
    }
    if (rand() < 0.32 || edge === 3) {
      const size = Math.ceil(rand() * 25) + 9
      for (let i = 0; i < size; i += 2) {
        cube(x, -i - 2, front + 1, 1.2, 2, 1, 0x1c5738)
        cube(x + (i % 4 ? 1 : -1), -i - 2, front + 2, 2, 2.5, 1, pick([0x2b763d, 0x529a24, 0x75b528]))
      }
    }
    for (let i = 0; i < 48; i++) {
      const u = x + rand() * 7 - 3.5,
        v = back + rand() * (depth - 3)
      cube(u, 0, v, rand() * 3 + 1, 0.25, rand() * 3 + 1, pick(greens))
      if (i % 5 || (Math.abs(u - length * 0.55) < 17 && Math.abs(v) < 22)) continue
      if (rand() < 0.85) {
        for (let j = 0; j < 3; j++) cube(u + j - 1, 0, v + j * 0.4, 1, rand() * 4 + 1, 1, pick(grass))
      } else {
        const height = Math.ceil(rand() * 5) + 3
        const petal = pick([0xffee51, 0xefeaff, 0xfffcec, 0xff9952, 0xff7989, 0xcca1ff])
        cube(u, 0, v, 0.85, height, 1, 0x398136)
        cube(u, height - 1, v, 3.6, 1.6, 2, petal)
        cube(u, height - 2, v, 1.6, 3.6, 2, petal)
        cube(u, height - 1, v + 1, 1.6, 1.6, 0.8, 0xffb820)
      }
    }
  }
  // Broad leaves and bushes frame the outer edges.
  for (let i = 0; i < 44; i++) {
    const x = rand() * length * 0.32,
      z = -27 + rand() * 15,
      h = 4 + rand() * 12
    cube(x, 0, z, 6, h, 6, pick([0x1b8845, 0x166643, 0x56a626, 0x378626]))
    cube(x, h, z, 5, 2, 5, pick(greens))
  }
  return land
}
