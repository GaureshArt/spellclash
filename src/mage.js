import { part, box } from './voxel.js'

const palettes = [
  [0x101437, 0x19206a, 0x233eae, 0x3060dc, 0x438aff, 0x88dcff, 0x00dbff, 0x1382ff],
  [0x280e30, 0x661234, 0xac1e3b, 0xe02d3e, 0xff4b42, 0xffad63, 0xff6621, 0xf92241],
  [0x1b1138, 0x4a176e, 0x7124ac, 0x9643db, 0xc062ff, 0xf09dff, 0xff7bfc, 0xb431dc],
  [0x082432, 0x0c4447, 0x087158, 0x18a267, 0x65db7c, 0xfff3aa, 0x8dfc69, 0x24cc98],
  [0x160f2b, 0x231932, 0x362646, 0x58365c, 0xcd5724, 0xffd654, 0xffc63f, 0xff552d],
]
const leather = 0x602c32,
  brown = 0xa9532e,
  gold = 0xffb52d,
  light = 0xffed80

export function makeMage(index) {
  const [ink, dark, mid, main, bright, hi, gem, shade] = palettes[index]
  const root = part()
  const pivot = part(root)
  const body = part(pivot)
  const head = part(body, 0, 17, 0)
  const staff = part(body, 11, 10, 7)
  const scarf = part(body, -4, 13, -4)
  const eyes = part(head, 0, 2, 6)
  const crystal = part(staff, 1, 11, 0)
  function block(p, x, y, z, w, h, d, c) {
    // Stepped corners on the wide brim, hood and robe.
    const r = Math.max(1, Math.floor(Math.min(d, w) / 5))
    box(p, x, y, z, w, h, d - 2 * r, c)
    box(p, x, y, z, w - 2 * r, h, d, c)
    if (r > 1) box(p, x, y, z, w - r, h, d - r, c)
  }
  for (const s of [-1, 1]) {
    box(pivot, 3.3 * s, 0, 1, 4.8, 3, 6.6, ink)
    box(pivot, 3.3 * s, 0.8, 1, 4.7, 2.5, 6.6, leather)
    box(pivot, 3.3 * s, 1, 3.8, 4.7, 1.5, 1.2, brown)
  }
  // Coat, belt, lapels and clasp.
  block(body, 0, 2, 0, 15, 1, 11, ink)
  block(body, 0, 3, 0, 15, 1, 11, gold)
  block(body, 0, 4, 0, 14, 3, 10, mid)
  block(body, 0, 6, 0, 12, 8, 9, main)
  box(body, 0, 3, 5, 4, 10, 1, dark)
  box(body, 0, 7, 0, 12.4, 2.2, 9.8, leather)
  box(body, 0, 7, 5.4, 3, 2, 1, gold)
  for (const s of [-1, 1]) {
    box(body, 2.4 * s, 3, 5.35, 1, 4, 0.9, bright)
    box(body, 4.5 * s, 4, 4.7, 1, 2, 1, dark)
    box(body, 1.6 * s, 9, 4.6, 1, 5, 1, gold)
  }
  const arm = part(body, -6, 13, 0)
  arm.rotation.x = -0.24
  arm.rotation.z = -0.18
  block(arm, 0, -5, 0, 5.5, 6, 7, main)
  block(arm, 0, -5, 0, 5.7, 1, 7.2, gold)
  box(arm, 0, -7, 0, 3.8, 2, 4, leather)
  box(arm, 0, -6.5, 1, 3, 1.5, 3, brown)
  block(body, 6.5, 9, 1, 5, 5.5, 7, bright)
  box(body, 8, 9, 4, 4, 4, 3, gold)
  box(body, 9, 9, 6, 4, 3.5, 2.5, leather)

  // A flowing split scarf.
  for (let n = 0; n < 6; n++) {
    box(scarf, -2 * n, -n * 0.65 + Math.sin(n) * 1.4, -n, 3, 3, 2, n === 4 ? gold : main)
    box(scarf, -1.5 * n, -n - 1, -n * 1.5, 2.5, 2, 2, mid)
  }
  block(body, 0, 12, 0, 14, 4, 12, dark)
  block(body, 0, 13, 0, 15, 3, 12.5, bright)
  block(body, 0, 15, 0, 14, 2, 12, main)
  box(body, -1, 12.4, 6.4, 3.5, 3.5, 1.2, gold)
  box(body, -1, 13, 7, 2.2, 2.2, 1, gem)

  block(head, 0, -1, 0, 15, 12, 12, dark)
  block(head, 0, 0, 0, 16, 10, 11, mid)
  box(head, 0, -0.5, 4, 12, 10, 4.6, ink)
  box(head, 0, 0, 5, 11, 9, 3, 0x0a0b22)
  for (const s of [-1, 1]) {
    box(head, 6.4 * s, 0, 5, 1.4, 9, 2.8, main)
    box(eyes, 3 * s, 0, 1, 2, 3.7, 1, 0xffb535)
    box(eyes, 3 * s, 1, 1.1, 2, 2.8, 1, 0xfffa9f)
  }

  if (index === 3) {
    // Layered woodland hood with a gold leaf pin and a long feather.
    block(head, 0, 8, 0, 19, 4, 16, main)
    block(head, -1, 12, 0, 16, 4, 14, mid)
    block(head, -2, 16, 0, 12, 3, 11, main)
    block(head, -5, 19, 0, 9, 2, 7, bright)
    box(head, -4, 8, 8, 3, 4, 2, gold)
    for (let i = 0; i < 6; i++) box(head, -5 - i * 1.3, 10 + i * 1.4, 7, 2.4, 4, 2, i % 2 ? light : gold)
  } else if (index === 4) {
    // Stepped crown and two swept horns.
    block(head, 0, 8, 0, 20, 8, 15, mid)
    block(head, 0, 16, 0, 16, 3, 13, main)
    block(head, 0, 9, 0, 20.5, 2, 15.5, gold)
    for (const side of [-1, 1]) {
      box(head, side * 9, 11, 0, 5, 6, 6, bright)
      box(head, side * 11, 15, 0, 4, 5, 5, gold)
      box(head, side * 12, 20, 0, 2, 3, 3, light)
      box(head, side * 5, 11, 7, 2, 5, 2, gold)
    }
    box(head, 0, 10, 8, 4, 10, 2, gold)
    box(head, 0, 11, 9, 2, 5, 2, shade)
  } else {
    // The hat bends away from the direction of the duel.
    block(head, 0, 8, 0, 27, 1.6, 21, ink)
    block(head, 0, 9, 0, 27, 1.3, 21, main)
    block(head, 0, 10, 0, 25, 1, 19, bright)
    block(head, -0.5, 11, 0, 18, 3, 15, mid)
    block(head, -0.5, 11, 0, 18.4, 2.3, 15.4, leather)
    block(head, -0.5, 11.5, 0, 18.5, 0.8, 15.5, gold)
    box(head, 1, 10.6, 7.9, 4.6, 3.9, 1, gold)
    box(head, 1, 11.4, 8.5, 2.8, 2.2, 0.7, dark)
    box(head, 1, 11.8, 9, 1.6, 1.5, 0.5, gem)
    block(head, -1, 13, 0, 16, 2.5, 13, main)
    block(head, -1.5, 15, 0, 14, 2.5, 12, main)
    block(head, -2, 17, 0, 11, 2, 10, main)
    block(head, -3, 19, 0, 9, 2, 8, bright)
    block(head, -5, 21, 0, 8, 2, 6, main)
    box(head, -7, 23, 0, 6, 1.5, 4, bright)
    box(head, -10, 22, 0, 3, 2, 3, main)
    box(head, -12, 21, 0, 2, 2, 2, mid)
    box(head, -12, 19.5, 0, 1, 2, 1, leather)
    box(head, -12, 18.5, 0, 2.3, 2, 2.3, gold)
    box(head, -4, 14, 6.65, 1, 3, 1, light)
    box(head, -4, 15, 6.65, 3, 1, 1, light)
    box(head, 2, 17, 4.9, 1, 1, 1, hi)
  }
  // Copper staff with a floating faceted crystal.
  box(staff, 0, -10, 0, 1.9, 19, 2, leather)
  box(staff, 0.45, -9, 0.8, 1, 17, 0.7, brown)
  for (const y of [-9, 3, 7]) box(staff, 0, y, 0, 2.4, 1.3, 2.4, gold)
  box(staff, 0, -1, 0, 4, 4, 3.6, leather)
  box(staff, 0, 0, 1, 4, 2.6, 2, brown)
  box(staff, 1, 8, 0, 7, 1.5, 3, brown)
  box(staff, 1, 9, 0, 6, 1, 3, gold)
  for (const s of [-1, 1]) {
    box(staff, 1 + 3 * s, 9, 0, 1.5, 2, 3, gold)
    box(staff, 1 + 4 * s, 10, 0, 1.5, 2.6, 2, light)
  }
  for (const [y, w] of [
    [0, 2],
    [1, 4],
    [2, 6],
    [5, 4],
    [6, 2],
  ]) {
    box(crystal, 0, y, 0, w, y === 2 ? 3 : 1, w, shade)
    box(crystal, 0.5, y, w / 2, w * 0.54, y === 2 ? 3 : 1, 0.4, gem)
  }
  box(crystal, -1, 3, 3, 1.5, 2.5, 1, 0xffffff)
  box(crystal, 0.2, 4, 3, 1, 1, 1, hi)

  function pose(t, cast, hit, jump, look) {
    const idle = Math.sin(t * 2.4 + index * 2)
    body.position.y = 0.45 + idle * 0.42
    head.rotation.z = idle * 0.022 + cast * 0.15 + hit * 0.2
    head.rotation.y = look * 0.23
    eyes.scale.y = (t + index * 1.4) % 4.6 > 4.47 || hit > 0.45 ? 0.15 : 1
    scarf.rotation.z = Math.sin(t * 3) * 0.14 - cast * 0.35
    staff.rotation.z = -0.18 + idle * 0.03 - cast * 0.92
    staff.position.y = 10 + idle * 0.45 + cast * 2
    crystal.position.y = 11.3 + Math.sin(t * 3.5) * 0.45
    crystal.rotation.y = t * 1.1
    pivot.rotation.y = 0.47 + Math.sin(t * 1.7) * 0.03 + cast * 0.23
    pivot.rotation.z = hit * 0.36 - cast * 0.08 + jump * 0.08
  }
  return { root, pose, crystal }
}
