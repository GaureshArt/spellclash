import { locals, atShop, sparRange, stallAt } from '../shared/encounters.js'
import { items } from './items.js'
import { catalog } from '../shared/shop.js'
import { buildMap } from './landscape.js'
import { makeMage } from './mage.js'
import { renderer, part } from './voxel.js'
import { icon } from './art.js'
import { play } from './audio.js'
import { cities, distance, gems, reach, mapSize, fare, region, sportsCity } from '../shared/map.js'

const $ = (s) => document.querySelector(s)
const keys = new Set()
const plane =
  '<svg class="icon" viewBox="0 0 16 16"><path fill="currentColor" d="M7 1h2v1h1v4l6 3v2l-6-1v3l2 1v1H4v-1l2-1v-3l-6 1V9l6-3V2h1z"/></svg>'
const jewel = items.gems
const avatars = [0, 1, 2, 3, 4].map((index) => {
  const canvas = document.createElement('canvas'),
    model = makeMage(index),
    frame = part()
  frame.add(model.root)
  frame.position.set(26, 8, 0)
  const r = renderer(canvas)
  r.resize(54, 58, part())
  return (t, moving) => {
    model.pose(t, 0, 0, 0, 0)
    model.root.rotation.z = moving ? Math.sin(t * 15) * 0.09 : 0
    r.clear()
    r.draw(frame)
    r.paint()
    return canvas
  }
})

export function exploration(socket, ui) {
  const { panel, button, esc, toast, copy } = ui
  const app = $('#app'),
    modal = $('dialog')
  let area,
    scene,
    ctx,
    map,
    players = [],
    id,
    me,
    near,
    offer,
    drag,
    goal,
    scale
  let gold = 0,
    inventory = {}
  let residents = [],
    selected,
    insideShop = false,
    offset = 0,
    inviteOrigin = location.origin
  socket.on('serverInfo', (info) => {
    offset = info.time - Date.now()
    if (info.lan && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
      const address = new URL(location.origin)
      address.hostname = info.lan
      inviteOrigin = address.origin
    }
  })
  let run = false,
    fly = false,
    last = '',
    sent = 0,
    balance = 0,
    collected = [],
    raf,
    old = 0
  const others = () => players.filter((p) => p.id !== id)
  const disabled = () => !area || modal.open || !socket.connected
  function move(force = false) {
    if (!area || !socket.connected || !me) return
    let x = 0,
      y = 0
    if (modal.open) goal = null
    if (!disabled()) {
      x = +(keys.has('d') || keys.has('arrowright')) - +(keys.has('a') || keys.has('arrowleft'))
      y = +(keys.has('s') || keys.has('arrowdown')) - +(keys.has('w') || keys.has('arrowup'))
      if (x || y) goal = null
      if (goal) {
        const dx = goal.x - me.x,
          dy = goal.y - me.y
        const len = Math.hypot(dx, dy)
        if (len > 6) {
          x = dx / len
          y = dy / len
        }
        if (!x && !y) goal = null
      }
    }
    const msg = { x, y, fly, run: run || keys.has('shift') }
    const key = JSON.stringify(msg)
    if (force || last !== key || ((x || y) && performance.now() - sent > 350)) {
      socket.emit('move', msg)
      last = key
      sent = performance.now()
    }
  }
  function resetInput() {
    keys.clear()
    goal = drag = null
    move()
  }
  function resize() {
    scale = Math.max(1.1, Math.min(innerWidth / 350, innerHeight / 350, 2))
    scene.width = Math.ceil(innerWidth / scale)
    scene.height = Math.ceil(innerHeight / scale)
    ctx.imageSmoothingEnabled = false
  }
  function shop() {
    resetInput()
    const rows = catalog
      .map(({ key, name, price, detail }) => {
        const coins = key === 'gems',
          owned = inventory[key]
        const short = (coins ? gold : balance) < price
        const cost = price + ' ' + (coins ? items.gold : jewel)
        return (
          '<button class="item" data-buy="' +
          key +
          '" ' +
          (owned || short ? 'disabled' : '') +
          '>' +
          '<span class="item-art ' +
          key +
          '">' +
          items[key] +
          '</span><span class="description">' +
          name +
          '<small>' +
          detail +
          '</small></span>' +
          '<b class="' +
          (owned ? 'owned' : '') +
          '">' +
          (owned ? 'Owned' : cost + '<span class="sr-only">' + (coins ? ' gold' : ' gems') + '</span>') +
          '</b></button>'
        )
      })
      .join('')
    const town = cities[region(me.x, me.y)]
    modal.innerHTML = panel(
      '<div class="canopy"></div><div class="shop-heading">' +
        '<img alt="" class="keeper" src="' +
        map.merchant.toDataURL() +
        '"><div><small>' +
        town.name +
        '</small><h2>Mage Market</h2></div>' +
        '<button class="square" aria-label="Close shop" data-action="dismiss">' +
        icon('close') +
        '</button></div>' +
        '<div class="purse"><span>' +
        items.gold +
        gold +
        ' gold</span><span>' +
        jewel +
        balance +
        ' gems</span></div>' +
        rows +
        '<p>Keep duel items in your battle tray and choose when to use them. Horses stay with you for this session.</p>',
      'shop'
    )
    if (!modal.open) modal.showModal()
  }
  function talk(n) {
    resetInput()
    if (distance(me, n) > sparRange) return toast('Move closer to ' + n.name)
    selected = n.key
    const sprite = n.palette ? avatars[n.palette](0, false) : map[n.key]
    modal.innerHTML = panel(
      '<div class="portrait ' +
        n.key +
        '"><img alt="" src="' +
        sprite.toDataURL() +
        '"></div>' +
        '<h2>' +
        n.name +
        '</h2><div class="tier">' +
        n.tier +
        '</div><p>' +
        n.greeting +
        '</p>' +
        (n.palette
          ? '<div class="reward">' +
            items.gold +
            ' Win ' +
            n.gold +
            ' gold</div><small>Equipped items will be used.</small>' +
            button('spar', 'Duel ' + n.name, 'swords')
          : n.key === 'guide'
            ? button('map', 'World Map', 'star')
            : button('shop', 'Shop', 'star')) +
        button('dismiss', 'Back', 'back', 'plain'),
      'conversation'
    )
    modal.showModal()
  }
  function travelMap() {
    resetInput()
    const routes = cities
      .map((c, i) => {
        const here = distance(me, c) < reach
        return (
          '<button class="btn violet route" data-city="' +
          i +
          '" ' +
          (here || balance < fare ? 'disabled' : '') +
          '>' +
          (here ? icon('check') : plane) +
          c.name +
          '</button>'
        )
      })
      .join('')
    modal.innerHTML = panel(
      '<h2>World Map</h2><canvas id="atlas" width="640" height="400"></canvas><p>Gold marks you, white marks other mages. Walk or fly free. Plane tickets cost ' +
        fare +
        ' gems.</p><div class="flights">' +
        routes +
        '</div>' +
        button('dismiss', 'Close', 'back', 'plain'),
      'routes'
    )
    modal.showModal()
    atlas()
  }
  function atlas() {
    if (!modal.open || !$('#atlas')) return
    const c = $('#atlas').getContext('2d')
    if (!map.atlas) {
      const atlas = (map.atlas = document.createElement('canvas'))
      atlas.width = 640
      atlas.height = 400
      const layer = atlas.getContext('2d')
      layer.drawImage(map.ground, map.pad, map.pad, mapSize.x / 2, mapSize.y / 2, 0, 0, 640, 400)
      for (const { sprite, x, y } of map.objects)
        layer.drawImage(
          sprite,
          (x - sprite.width / 2) / 8,
          (y - sprite.height + 14) / 8,
          sprite.width / 8,
          sprite.height / 8
        )
      layer.font = '26px "Jersey 10"'
      layer.textAlign = 'center'
      for (const city of cities) {
        const x = Math.max(65, city.x / 8),
          y = city.y / 8 - 23
        layer.fillStyle = '#161a37'
        const w = layer.measureText(city.name).width + 12
        layer.fillRect(x - w / 2, y - 20, w, 27)
        layer.fillStyle = '#fffbd3'
        layer.fillText(city.name, x, y)
      }
    }
    c.drawImage(map.atlas, 0, 0)
    for (const p of [...others(), me]) {
      c.fillStyle = '#171433'
      c.fillRect(p.x / 8 - 8, p.y / 8 - 8, 16, 16)
      c.fillStyle = p === me ? '#ffda24' : 'white'
      c.fillRect(p.x / 8 - 5, p.y / 8 - 5, 10, 10)
    }
  }
  function update(playersList) {
    const old = players
    players = playersList
    for (const p of players) {
      const prev = old.find((v) => v.id === p.id)
      const smooth = prev && distance(p, prev) < 80
      p.sx = smooth ? prev.sx : p.x
      p.sy = smooth ? prev.sy : p.y
      p.left = smooth && prev.x !== p.x ? prev.x > p.x : (prev?.left ?? p.red)
      p.lift = prev?.lift || 0
    }
    me = players.find((p) => p.id === id)
    if (!me || !area) return
    if (players.length > old.length && old.length) {
      play('join')
      toast('A mage joined the world!')
    }
    const active = others()
      .filter((p) => p.online && !p.busy)
      .sort((a, b) => distance(a, me) - distance(b, me))
    near = active.find((p) => distance(p, me) <= reach)
    const city = cities[region(me.x, me.y)]
    const inside = atShop(me, insideShop)
    if (!insideShop && inside && !disabled() && !offer) {
      play('join')
      shop()
    }
    insideShop = inside
    buttons()
    $('.location').textContent = city.name
    $('.online-count').textContent = players.filter((p) => p.online).length + ' online'
    const hint = $('.nearby')
    hint.hidden = !!near || (!active.length && !!$('[data-action=solo]').dataset.rival)
    const nearest = active[0]
    hint.textContent = nearest
      ? nearest.name +
        '  ·  ' +
        cities[region(nearest.x, nearest.y)].name +
        '  ·  ' +
        Math.round(distance(nearest, me)) +
        ' m  ' +
        direction(nearest)
      : area === 'public'
        ? 'Tap a mage with crossed swords to duel'
        : 'Invite a friend to duel'
    const challenge = $('[data-action=challenge]')
    challenge.hidden = !near
    if (near) challenge.querySelector('span').textContent = 'Duel ' + near.name
    atlas()
  }
  function soloPrompt() {
    const solo = $('[data-action=solo]')
    const nearest = others().some((p) => p.online && !p.busy)
      ? null
      : residents
          .filter((n) => n.palette && distance(me, n) <= sparRange)
          .sort((a, b) => distance(a, me) - distance(b, me))[0]
    if (solo.dataset.rival === (nearest?.key ?? '')) return
    solo.dataset.rival = nearest?.key ?? ''
    solo.hidden = !nearest
    if (nearest) solo.querySelector('span').textContent = 'Duel ' + nearest.name
    $('.nearby').hidden = !!near || !!nearest
  }
  function direction(p) {
    return ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'][
      (8 + Math.round((Math.atan2(p.y - me.y, p.x - me.x) * 4) / Math.PI)) % 8
    ]
  }
  // Ease the view up near the stadium to keep the statues below the HUD.
  function cameraLift() {
    const arena = cities[sportsCity]
    const distanceToArena = Math.hypot(me.sx - arena.x, me.sy - arena.y)
    return (
      12 +
      Math.min(1, Math.max(0, (360 - distanceToArena) / 240)) *
        Math.min(40, Math.max(0, 235 - scene.height / 2))
    )
  }
  function draw(ms) {
    raf = requestAnimationFrame(draw)
    if (ms - old < 30 || !me) return
    old = ms
    move()
    const t = (Date.now() + offset) / 1000,
      w = scene.width,
      h = scene.height
    for (const p of players) {
      p.sx += (p.x - p.sx) * 0.54
      p.sy += (p.y - p.sy) * 0.54
      p.lift += ((p.fly ? 38 : 0) - p.lift) * 0.25
    }
    const cx = Math.round(me.sx - w / 2),
      cy = Math.round(me.sy - h / 2 - cameraLift())
    ctx.drawImage(
      map.ground,
      -map.pad * 2 - cx,
      -map.pad * 2 - cy,
      map.ground.width * 2,
      map.ground.height * 2
    )
    ctx.save()
    ctx.translate(-cx, -cy)
    ctx.textAlign = 'center'
    ctx.font = '16px "Jersey 10"'
    const box = (x, y, w, h, color) => {
      ctx.fillStyle = color
      ctx.fillRect(Math.round(x), Math.round(y), w, h)
    }
    const visible = (o) => Math.abs(o.x - me.x) < w / 2 + 140 && Math.abs(o.y - me.y) < h / 2 + 190
    const glow = (x, y, r, color) => {
      const fill = ctx.createRadialGradient(x, y, 0, x, y, r)
      fill.addColorStop(0, color + 'cd')
      fill.addColorStop(1, color + '00')
      ctx.fillStyle = fill
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
    for (const { sprite, x, y } of map.objects) {
      if (!visible({ x, y })) continue
      // Fade foreground scenery as a walking player passes behind it.
      const behind =
        !me.fly && y > me.sy && y - me.sy < sprite.height - 9 && Math.abs(x - me.sx) < sprite.width * 0.38
      if (behind) ctx.globalAlpha = 0.42
      box(x - sprite.width * 0.3, y - 5, sprite.width * 0.62, 10, '#20274542')
      ctx.drawImage(sprite, Math.round(x - sprite.width / 2), Math.round(y + 14 - sprite.height))
      ctx.globalAlpha = 1
      if (sprite === map.lamp) {
        glow(x, y - 24, 19 + Math.sin(t * 4 + x) * 2, '#ffb72e')
        box(x - 2, y - 27, 4, 6, '#fffac4')
      }
      if (map.homes.includes(sprite)) {
        for (let n = 0; n < 6; n++) {
          const phase = (t * 0.25 + n / 6 + x) % 1
          ctx.globalAlpha = (1 - phase) * 0.52
          box(
            x - 13 + Math.sin(t + phase * 7) * 4 + phase * 10,
            y - 68 - 36 * phase,
            4 + phase * 4,
            5,
            '#fff7dd'
          )
        }
        ctx.globalAlpha = 1
      }
    }
    for (const [i, city] of cities.entries()) {
      if (visible(city)) map.districts[i]?.animate({ box, glow }, city.x, city.y, t)
      box(city.x - 49, city.y - 87, 98, 18, '#161834')
      ctx.fillStyle = '#ffdf79'
      ctx.fillText(city.landmark, city.x, city.y - 74)
    }
    gems.forEach((g, i) => {
      if (collected.includes(i)) return
      const y = g.y - 5 + Math.sin(t * 3 + i) * 3
      if (!visible(g)) return
      glow(g.x, y, 13, '#ff9bfd')
      box(g.x - 5, g.y + 2, 11, 3, '#23502977')
      for (let n = -3; n <= 3; n++) {
        const r = 7 - Math.abs(n) * 2
        box(g.x - r, y + n * 2, r * 2, 2, n > 0 ? '#7229bf' : '#bd57ff')
      }
      box(g.x - 2, y - 4, 3, 4, '#fdf1ff')
      box(g.x + 7, y - 6, 2, 2, '#fff')
    })
    const animal = (sprite, x, y, left = false, hop = 0) => {
      box(x - 10, y - 4, 21, 5, '#21214744')
      ctx.save()
      ctx.translate(Math.round(x), Math.round(y - hop))
      if (left) ctx.scale(-1, 1)
      ctx.drawImage(sprite, -Math.floor(sprite.width / 2), 14 - sprite.height)
      ctx.restore()
    }
    const town = cities[region(me.x, me.y)]
    const { x: tx, y: ty } = town
    animal(map.merchant, tx + 100, ty + 21, false, Math.sin(t * 3))
    animal(map.horses[0], tx + 158, ty + 29, true)
    animal(
      map.fox,
      tx - 70 + Math.sin(t * 0.53) * 34,
      ty + 56,
      Math.cos(t * 0.53) < 0,
      Math.abs(Math.sin(t * 6)) * 2
    )
    animal(map.rabbit, tx + 65 + Math.sin(t * 0.78) * 14, ty + 62, false, Math.max(0, Math.sin(t * 5)) * 5)
    function tag(label, x, y, duelist = false) {
      const length = Math.ceil(ctx.measureText(label).width) + 12
      const left = Math.round(x - length / 2)
      box(left, y, length, 17, '#13122c')
      box(left + 2, y + 2, length - 4, 13, duelist ? '#492137' : '#262945')
      ctx.fillStyle = duelist ? '#ffdd7a' : '#fff4cb'
      ctx.fillText(label, Math.round(x), Math.round(y) + 13)
      if (duelist) {
        for (const s of [-1, 1]) {
          for (let i = 0; i < 10; i++) box(x + s * (i - 5), y - 11 + i, 2, 2, i < 7 ? '#fff5ca' : '#fcae34')
          box(x + s * 3 - 1, y - 5, 5, 1, '#ffbb3e')
        }
      }
    }
    residents = locals(town, t)
    soloPrompt()
    for (const n of residents) {
      if (n.palette) {
        const bob = 2 + Math.sin(t * 2 + n.palette) * 2
        animal(avatars[n.palette](t, true), n.x, n.y, n.left, 6 + bob)
        tag(n.name, n.x, n.y - 66 - bob, true)
      } else {
        animal(map[n.key], n.x, n.y, n.left, Math.abs(Math.sin(t * 5)) * 2)
        box(n.x - 7, n.y - 50, 15, 10, '#161530')
        box(n.x - 4, n.y - 40, 3, 3, '#161530')
        for (const dx of [-4, 0, 4]) box(n.x + dx - 1, n.y - 46, 2, 2, '#ffdf79')
      }
    }
    tag('Shop', tx + 117, ty - 56)
    // Regional weather moves at a different speed from the ground.
    const zone = region(me.x, me.y)
    for (let j = 0; j < 42; j++) {
      const dx = (((j * 157 + Math.sin(t + j) * 7) % w) + w) % w
      const dy = (j * 67 + (zone === 3 ? 8 : 14) * t) % h
      const color = [
        '#fffeab',
        '#37faff',
        '#3efbff',
        '#72ffcc',
        '#ffe656',
        '#98f683',
        '#eb83ff',
        '#ffb540',
        '#fff2b4',
      ][zone]
      ctx.globalAlpha = 0.38 + Math.sin(j + t * 2) * 0.3
      box(cx + dx, cy + (zone === 3 ? dy : h - dy), 2, zone === 1 ? 7 : 2, color)
    }
    ctx.globalAlpha = 1
    if (goal) {
      ctx.strokeStyle = 'white'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.ellipse(goal.x, goal.y, 8, 4, 0, 0, 7)
      ctx.stroke()
    }
    const labels = []
    for (const p of [...others(), me]) {
      if (!visible(p)) continue
      const moving = Math.abs(p.x - p.sx) + Math.abs(p.y - p.sy) > 0.3
      const x = Math.round(p.sx),
        y = Math.round(p.sy),
        lift = Math.round(p.lift + (moving || p.fly ? Math.abs(Math.sin(t * (p.fly ? 3 : 10))) * 4 : 0))
      ctx.fillStyle = '#22203855'
      ctx.beginPath()
      ctx.ellipse(x, y, 15, 5, 0, 0, 7)
      ctx.fill()
      if (p === me || p === near) {
        ctx.strokeStyle = p === me ? '#ffef64' : '#fff'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
      if (p.fly)
        for (let n = 0; n < 8; n++)
          box(x + Math.sin(t * 4 + n) * 11, y - ((t * 46 + n * 5) % 36), 2, 2, '#fff2aa')
      const sprite = avatars[+p.red](t, moving && !p.fly)
      ctx.save()
      ctx.translate(x, y - lift)
      if (p.left) ctx.scale(-1, 1)
      if (p.ride) {
        ctx.drawImage(map.horses[moving ? (Math.sin(t * 12) > 0 ? 1 : 2) : 0], -38, -51)
        ctx.drawImage(sprite, -26, -57, 46, 46)
      } else ctx.drawImage(sprite, -27, -50)
      ctx.restore()
      const label = (p === me ? 'You' : p.name) + (p.busy ? ' • In duel' : !p.online ? ' • Away' : '')
      const width = Math.ceil(ctx.measureText(label).width) + 12
      let top = y - 66 - lift - (p.ride ? 9 : 0)
      while (
        labels.some(
          (rect) => Math.abs(rect.x - x) < (rect.width + width) / 2 && Math.abs(rect.top - top) < 18
        )
      )
        top -= 19
      labels.push({ top, width, x })
      box(x - width / 2, top, width, 17, '#141632ee')
      ctx.fillStyle = p === me ? '#ffe464' : 'white'
      ctx.fillText(label, x, top + 13)
    }
    // Repeat flight paths across the world. The camera only selects visible copies.
    for (let j = 0; j < 5; j++) {
      const phase = (t * (24 + j) + j * 157) % 800
      const altitude = j * 97 + Math.sin(t + j) * 8
      for (let y = altitude + Math.ceil((cy - 8 - altitude) / 480) * 480; y < cy + h + 8; y += 480) {
        for (let x = phase + Math.ceil((cx - 14 - phase) / 800) * 800; x < cx + w + 14; x += 800) {
          box(x, y, 5, 3, '#202940')
          for (const s of [-1, 1]) {
            box(x + 1 + 4 * s, y - 1, 3, 2, '#ffffff')
            box(x + 1 + 7 * s, y + Math.sin(t * 8 + j) * 3 - 1, 4, 2, '#314775')
          }
        }
      }
    }
    ctx.restore()
  }
  function show({ code, players: initial, id: mine }) {
    stop()
    area = code
    id = mine
    map ||= buildMap()
    fly = initial.find((p) => p.id === mine).fly
    app.className = 'exploring'
    app.innerHTML =
      '<canvas id="map"></canvas><div class="places"><div><strong class="location"></strong><small class="online-count"></small></div>' +
      (area === 'public'
        ? '<div class="public">Public world</div>'
        : '<button data-action="invite" title="Copy invite link">' +
          icon('copy') +
          ' ' +
          code +
          '</button>') +
      '</div><div class="travel"><button class="shop-link" data-action="shop">' +
      items.shop +
      ' Shop</button><span>' +
      jewel +
      '<b id="gems">' +
      balance +
      '</b></span><button data-action="map">' +
      items.map +
      ' Map</button></div>' +
      '<div class="actions"><div class="nearby"></div>' +
      button('challenge', '<span></span>', 'swords') +
      '<button hidden data-action="solo" class="solo">' +
      icon('swords') +
      '<span></span><kbd>E</kbd></button>' +
      '<div class="moves"><button data-action="run">Run <kbd>⇧</kbd></button><span class="tip">Tap to move <small>or use WASD</small></span><button data-action="ride" hidden>Ride</button><button data-action="fly">Fly <kbd>F</kbd></button></div></div>'
    scene = $('#map')
    ctx = scene.getContext('2d')
    resize()
    update(initial)
    buttons()
    function point(e) {
      goal = {
        x: me.sx + (e.clientX - innerWidth / 2) / scale,
        y: me.sy + (e.clientY - innerHeight / 2) / scale - cameraLift(),
      }
    }
    scene.onpointerdown = (e) => {
      point(e)
      const stall = stallAt(cities[region(me.x, me.y)])
      if (Math.abs(stall.x - goal.x) < 36 && goal.y > stall.y - 60 && goal.y < stall.y + 23) {
        shop()
        return
      }
      const n = residents.find(
        (n) => Math.abs(goal.x - n.x) < 24 && goal.y < n.y + 5 && goal.y > n.y - (n.palette ? 76 : 51)
      )
      if (n) {
        talk(n)
        return
      }
      drag = e.pointerId
      scene.setPointerCapture(drag)
    }
    scene.onpointermove = (e) => {
      if (drag === e.pointerId) point(e)
    }
    scene.onpointerup = () => (drag = null)
    raf = requestAnimationFrame(draw)
  }
  function stop() {
    cancelAnimationFrame(raf)
    area = offer = me = null
    residents = []
    insideShop = false
    selected = null
    players = []
    resetInput()
    last = ''
  }
  function buttons() {
    $('[data-action=ride]').hidden = !inventory.horse
    $('[data-action=ride]').textContent = me.ride ? 'Dismount' : 'Ride'
    $('[data-action=ride]').classList.toggle('active', me.ride)
    $('.tip').hidden = !!inventory.horse
    $('[data-action=run]').classList.toggle('active', run)
    $('[data-action=fly]').classList.toggle('active', fly)
  }
  function act(action) {
    switch (action) {
      case 'run':
        run = !run
        buttons()
        move(true)
        break
      case 'fly':
        fly = !fly
        buttons()
        move(true)
        play('jump')
        break
      case 'map':
        modal.close()
        travelMap()
        break
      case 'shop':
        shop()
        break
      case 'ride':
        fly = false
        socket.emit('ride')
        break
      case 'spar':
        modal.close()
        socket.emit('spar', selected)
        break
      case 'invite':
        copy(
          inviteOrigin + '/?room=' + area,
          inviteOrigin === location.origin ? 'Invite link' : 'Wi-Fi invite link'
        )
        break
      case 'solo': {
        const person = residents.find((n) => n.key === $('[data-action=solo]').dataset.rival)
        if (person) talk(person)
        break
      }
      case 'challenge':
        if (near) socket.emit('challenge', near.id)
        break
      case 'accept':
      case 'cancel':
        if (offer) socket.emit('respond', { id: offer.id, accept: action === 'accept' })
        break
    }
  }
  addEventListener('keydown', (e) => {
    if (disabled() || e.repeat || e.ctrlKey || e.metaKey) return
    const key = e.key.toLowerCase()
    if (key === 'f') act('fly')
    if (key === 'h' && inventory.horse) act('ride')
    if (key === 'm') act('map')
    if (key === 'e') act(near ? 'challenge' : 'solo')
    keys.add(key)
    move()
  })
  addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase())
    move()
  })
  addEventListener('resize', () => {
    if (area) resize()
  })
  addEventListener('blur', resetInput)
  modal.addEventListener('cancel', (e) => {
    if (offer) {
      e.preventDefault()
      act('cancel')
    }
  })
  modal.addEventListener('click', (e) => {
    const item = e.target.closest('[data-buy]')
    if (item && area) socket.emit('buy', item.dataset.buy)
    const route = e.target.closest('[data-city]')
    if (!route || !area) return
    resetInput()
    socket.emit('travel', +route.dataset.city)
    modal.close()
  })
  socket.on('positions', (list) => {
    if (area) update(list)
  })
  socket.on('wallet', (data) => {
    if (data.balance > balance && collected.length < data.collected.length && area) {
      play('dice')
      toast('+1 gem • +2 gold')
    }
    balance = data.balance
    gold = data.gold
    inventory = data.inventory
    if (area) buttons()
    collected = data.collected
    if ($('#gems')) $('#gems').textContent = balance
  })
  socket.on('bought', (key) => {
    play('ready')
    if (modal.open && $('.shop')) {
      shop()
      const row = $('[data-buy=' + key + ']')
      row.animate(
        [
          { background: '#37957c', scale: 1.03 },
          { background: '#353960', scale: 1 },
        ],
        { duration: 500 }
      )
    }
  })
  socket.on('arrival', (i) => {
    fly = false
    buttons()
    play('join')
    scene.animate(
      [
        { filter: 'brightness(4)', scale: 1.4 },
        { filter: 'brightness(1)', scale: 1 },
      ],
      { duration: 600 }
    )
    toast('Welcome to ' + cities[i].name + '!')
  })
  socket.on('offer', (data) => {
    offer = data
    modal.close()
    if (!offer) return
    resetInput()
    play('join')
    modal.innerHTML = panel(
      '<h2>Duel Contract</h2><p>' +
        (offer.incoming
          ? esc(offer.from) + ' challenges you!'
          : 'Waiting for ' + esc(offer.to) + ' to accept…') +
        '</p><p>Reduce your rival to 0 HP. Winner earns 2 gems.</p>' +
        '<div class="timer"><div></div></div>' +
        (offer.incoming ? button('accept', 'Accept Duel', 'swords') : '') +
        button('cancel', offer.incoming ? 'Decline' : 'Cancel', 'close', 'plain')
    )
    modal.showModal()
    $('dialog .timer div').animate([{ scale: '1 1' }, { scale: '0 1' }], {
      duration: 15000,
      fill: 'forwards',
    })
  })
  return {
    show,
    stop,
    act,
    get active() {
      return !!area
    },
  }
}
