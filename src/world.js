import { Vector3 } from 'three'
import { renderer, part, box } from './voxel.js'
import { makeMage } from './mage.js'
import { island } from './islands.js'

export function createWorld(onHit) {
  const stage = document.querySelector('#world')
  const canvas = document.querySelector('#arena')
  const graphics = renderer(canvas)
  const fx = document.querySelector('#magic')
  const ctx = fx.getContext('2d')
  let opponent = 1
  const mages = [makeMage(0), makeMage(opponent)]
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const spells = [
    ['#d5ffff', '#1bdaff', '#3186ff'],
    ['#fff3b0', '#ff9331', '#ff3341'],
    ['#fff8f9', '#eb71ff', '#ae38fc'],
    ['#fffba2', '#9dff47', '#17c780'],
    ['#fff6cb', '#ffac24', '#ed3508'],
  ]
  const colors = spells.slice(0, 2)
  let width,
    height,
    floor,
    scale,
    ratio,
    x,
    battle = false,
    winner = null
  let shot,
    previous = 0,
    cursor = 0,
    aim = 0,
    pointer = 0
  const hops = [-10, -10],
    particles = []
  const now = () => performance.now() / 1000
  const buttons = [...stage.querySelectorAll('button')]

  function resize() {
    const w = stage.clientWidth,
      h = stage.clientHeight
    ratio = Math.max(1.45, Math.min(w / 530, h / 310))
    fx.width = width = Math.round(w / ratio)
    fx.height = height = Math.round(h / ratio)
    const small = w < 740 || w / h < 1.08
    scale = small ? Math.min(width / 123, height / 217) : Math.min(height / 143, width / 232)
    floor = Math.round(height * (small ? (battle ? 0.405 : 0.437) : battle ? 0.535 : 0.742))
    x = Math.round(width * (small ? 0.215 : battle ? 0.205 : 0.172))
    const land = part()
    const extent = Math.round((width * (small ? 0.43 : battle ? 0.36 : 0.32)) / 8) * 8
    mages.forEach((mage, i) => {
      const dir = i ? -1 : 1
      const spot = i ? width - x : x
      const cliff = island(land, dir, extent, 535 + i * 7841)
      cliff.position.set(i ? width : 0, (height - floor) / graphics.cos, 0)
      const shade = part(land, spot, cliff.position.y + 0.45, 0)
      for (const [w, d] of [
        [19, 8],
        [16, 12],
        [12, 15],
      ])
        box(shade, 0, 0, 0, w * scale, 0.15, d * scale, 0x48772a)
      box(shade, 0, 0.16, 0, 13 * scale, 0.1, 8 * scale, 0x2f5430)
      mage.dir = dir
      mage.root.scale.setScalar(scale)
      Object.assign(buttons[i].style, {
        left: (spot / width) * 100 + '%',
        top: ((floor - scale * 21) / height) * 100 + '%',
        width: ((scale * 35) / width) * 100 + '%',
        height: ((scale * 45) / height) * 100 + '%',
      })
    })
    graphics.resize(width, height, land)
  }
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', (e) => {
    aim = e.clientX / innerWidth - 0.5
    pointer = e.clientX / ratio
  })
  function star(x, y, size, color) {
    ctx.fillStyle = color
    const r = Math.ceil(size / 3)
    ctx.fillRect(Math.round(x) - r, Math.round(y) - size, 2 * r, 2 * size)
    ctx.fillRect(Math.round(x) - size, Math.round(y) - r, 2 * size, 2 * r)
  }
  function glow(x, y, size, color) {
    const fill = ctx.createRadialGradient(x, y, 0, x, y, size)
    fill.addColorStop(0, color + 'dd')
    fill.addColorStop(1, color + '00')
    ctx.fillStyle = fill
    ctx.fillRect(x - size, y - size, 2 * size, 2 * size)
  }
  function burst(x, y, palette, count, power) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * 6.28,
        velocity = (Math.random() + 0.15) * power
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 10,
        life: 0.3 + Math.random() * 0.6,
        c: palette[i % palette.length],
        size: 1 + Math.random() * 2.3,
      })
    }
  }
  function frame(ms) {
    requestAnimationFrame(frame)
    if (document.body.classList.contains('in-world')) return
    const t = ms / 1000,
      dt = Math.min(0.07, t - previous)
    if (t - previous < 0.025) return
    previous = t
    const anim = motion.matches ? 0 : t
    cursor += (aim - cursor) * 0.08
    if (!motion.matches) stage.style.setProperty('--drift', cursor * 12 + 'px')
    ctx.clearRect(0, 0, width, height)
    graphics.clear()
    const age = shot ? t - shot.start : 10
    const flight = Math.min(1, Math.max(0, (age - 0.21) / 0.55))
    const struck = age > 0.76 && age < 1.32
    for (let i = 0; i < 2; i++) {
      const mage = mages[i],
        origin = i ? width - x : x
      const casting = shot?.from === i
      const cast = casting && age < 0.98 ? Math.sin((age / 0.98) * Math.PI) ** 0.6 : 0
      const hit = !casting && struck ? Math.sin(((age - 0.76) / 0.56) * Math.PI) : 0
      const jump = Math.max(
        0,
        t - hops[i] < 0.55 ? Math.sin(((t - hops[i]) / 0.55) * Math.PI) : 0,
        winner === i ? Math.max(0, Math.sin(anim * 5)) : 0
      )
      const look = Math.max(-1, Math.min(1, (((pointer - origin) * mage.dir) / width) * 3))
      mage.pose(anim, cast, hit, jump, motion.matches ? 0 : look)
      // Mirror the entire 3D hierarchy for the red mage using the parent transform.
      mage.root.position.set(
        origin + mage.dir * scale * (2 * cast - 5 * hit),
        (height - floor) / graphics.cos + scale * (jump * 6 + hit * 3),
        0
      )
      mage.root.scale.x = scale * mage.dir
      graphics.draw(mage.root)
      const tip = graphics.project(mage.crystal.localToWorld(new Vector3(0, 3, 0)))
      mage.tip = tip
      glow(tip.x, tip.y, (9 + cast * 8 + Math.sin(anim * 5)) * scale, colors[i][1])
      star(tip.x, tip.y, Math.round(scale * 1.6), '#fff')
      for (let j = 0; j < 10; j++) {
        const a = (anim * 0.8 + j * 0.68) % 1
        ctx.globalAlpha = Math.sin(a * Math.PI)
        const px = tip.x + Math.sin(j * 43 + anim * 2) * scale * (5 + j * 0.62),
          py = tip.y + (4 - a * 19) * scale
        if (j % 4) {
          ctx.fillStyle = colors[i][j % 2]
          ctx.fillRect(Math.round(px), Math.round(py), 2, 2)
        } else star(px, py, 2, 'white')
      }
      ctx.globalAlpha = 1
    }
    graphics.paint()
    if (shot) {
      const dir = shot.from,
        palette = colors[dir]
      if (!shot.tip) shot.tip = mages[dir].tip
      const endX = dir ? x : width - x,
        endY = floor - scale * 19
      if (age > 0.21 && flight < 1) {
        const px = shot.tip.x + (endX - shot.tip.x) * flight
        const py = shot.tip.y + (endY - shot.tip.y) * flight - Math.sin(Math.PI * flight) * height * 0.105
        burst(px, py, palette, 8, 34)
        glow(px, py, 28, palette[1])
        star(px, py, 12, palette[1])
        star(px, py, 7, '#fff')
      }
      if (flight === 1 && !shot.done) {
        shot.done = true
        burst(endX, endY, palette, 65, 105)
        onHit(1 - dir)
        if (!motion.matches)
          stage.animate(
            [
              { translate: '-5px 0' },
              { translate: '4px 3px' },
              { translate: '-3px -2px' },
              { translate: '0' },
            ],
            { duration: 220 }
          )
      }
      if (struck) {
        const fade = (age - 0.76) / 0.56
        ctx.globalAlpha = 1 - fade
        glow(endX, endY, 70, '#fff4c4')
        star(endX, endY, Math.round(28 * (1 - fade)), 'white')
        ctx.globalAlpha = 1
      }
      if (age > 1.4) shot = null
    }
    if (winner !== null && !motion.matches && Math.random() < 0.15)
      burst(
        Math.random() * width,
        height * Math.random() * 0.4,
        ['#ffcf41', '#ff5775', '#91fffe', '#ffffff'],
        24,
        54
      )
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]
      p.life -= dt
      if (p.life < 0) {
        particles.splice(i, 1)
        continue
      }
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 95 * dt
      ctx.fillStyle = p.c
      const size = Math.ceil(p.life * p.size * 2)
      ctx.fillRect(Math.round(p.x), Math.round(p.y), size, size)
    }
    for (let i = 0; i < 52; i++) {
      const py = height - ((anim * 7 + i * 37) % (height * 0.73))
      const px = (i * 147.31 + Math.sin(anim + i) * 7) % width
      ctx.globalAlpha = 0.45 + 0.45 * Math.sin(anim * 2 + i)
      star(px, py, i % 6 === 0 ? 2 : 1, i % 3 ? '#fffbd6' : '#fdff82')
    }
    ctx.globalAlpha = 1
  }
  function jump(i) {
    hops[i] = now()
    burst(i ? width - x : x, floor - 8, colors[i], 24, 55)
  }
  resize()
  requestAnimationFrame(frame)
  return {
    jump,
    attack(from) {
      shot = { from, start: now() }
    },
    setState(active, won, palette = 1) {
      if (palette !== opponent) {
        opponent = palette
        mages[1] = makeMage(opponent)
        colors[1] = spells[opponent]
        if (active === battle) resize()
      }
      winner = won
      if (active !== battle) {
        shot = null
        battle = active
        resize()
      }
    },
  }
}
