import { catalog } from '../shared/shop.js'
import { buildMap } from './landscape.js'
import { makeMage } from './mage.js'
import { renderer, part } from './voxel.js'
import { icon } from './art.js'
import { play } from './audio.js'
import { cities, distance, gems, reach, mapSize, fare, region } from '../shared/map.js'

const $ = (s) => document.querySelector(s)
const keys = new Set()
const plane =
  '<svg class="icon" viewBox="0 0 16 16"><path fill="currentColor" d="M7 1h2v1h1v4l6 3v2l-6-1v3l2 1v1H4v-1l2-1v-3l-6 1V9l6-3V2h1z"/></svg>'
const jewel = '<span class="jewel"></span>'
const avatars = [false, true].map((red) => {
  const canvas = document.createElement('canvas'),
    model = makeMage(+red),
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
    inventory = {},
    npc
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
    const items = catalog
      .map(({ key, name, price, detail }) => {
        const coins = key === 'gems'
        const owned = inventory[key]
        const cost = coins ? price + ' gold' : price + ' ' + jewel
        return (
          '<button class="item" data-buy="' +
          key +
          '" ' +
          (owned || (coins ? gold : balance) < price ? 'disabled' : '') +
          '><span>' +
          name +
          '<small>' +
          detail +
          '</small></span><b>' +
          (owned ? 'Owned' : cost) +
          '</b></button>'
        )
      })
      .join('')
    modal.innerHTML = panel(
      '<h2>Mage Market</h2><div class="purse">' +
        gold +
        ' gold &nbsp; ' +
        jewel +
        ' ' +
        balance +
        ' gems</div>' +
        items +
        '<p>Spells and potions activate once automatically. Find gems around the world for bonus gold.</p>' +
        button('dismiss', 'Close', 'back', 'plain'),
      'shop'
    )
    if (!modal.open) modal.showModal()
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
    buttons()
    $('.location').textContent = city.name
    $('.online-count').textContent = players.filter((p) => p.online).length + ' online'
    const hint = $('.nearby')
    hint.hidden = !!near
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
        ? 'Explore while you wait for a mage'
        : 'Invite a friend to duel'
    const challenge = $('[data-action=challenge]')
    challenge.hidden = !near
    if (near) challenge.querySelector('span').textContent = 'Duel ' + near.name
    atlas()
  }
  function direction(p) {
    return ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'][
      (8 + Math.round((Math.atan2(p.y - me.y, p.x - me.x) * 4) / Math.PI)) % 8
    ]
  }
  function draw(ms) {
    raf = requestAnimationFrame(draw)
    if (ms - old < 30 || !me) return
    old = ms
    move()
    const t = Date.now() / 1000,
      w = scene.width,
      h = scene.height
    for (const p of players) {
      p.sx += (p.x - p.sx) * 0.54
      p.sy += (p.y - p.sy) * 0.54
      p.lift += ((p.fly ? 38 : 0) - p.lift) * 0.25
    }
    const cx = Math.round(me.sx - w / 2),
      cy = Math.round(me.sy - h / 2 - 12)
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
    for (const { sprite, x, y } of map.objects) {
      if (!visible({ x, y })) continue
      // Fade foreground scenery as a walking player passes behind it.
      const behind =
        !me.fly && y > me.sy && y - me.sy < sprite.height - 9 && Math.abs(x - me.sx) < sprite.width * 0.38
      if (behind) ctx.globalAlpha = 0.42
      box(x - sprite.width * 0.3, y - 5, sprite.width * 0.62, 10, '#20274542')
      ctx.drawImage(sprite, Math.round(x - sprite.width / 2), Math.round(y + 14 - sprite.height))
      ctx.globalAlpha = 1
    }
    for (const city of cities) {
      box(city.x - 49, city.y - 87, 98, 18, '#161834')
      ctx.fillStyle = '#ffdf79'
      ctx.fillText(city.landmark, city.x, city.y - 74)
    }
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
    npc = { x: tx - 107 + Math.sin(t * 0.54) * 20, y: ty + 6 + Math.cos(t * 0.54) * 16 }
    ctx.save()
    ctx.filter = 'hue-rotate(255deg)'
    animal(avatars[0](t, true), npc.x, npc.y, Math.cos(t * 0.54) < 0, 8)
    ctx.restore()
    for (const [label, x, y] of [
      ['Shop', tx + 117, ty - 54],
      ['Rune Bot', npc.x, npc.y - 62],
    ]) {
      box(x - 30, y, 60, 16, '#191940')
      ctx.fillStyle = '#ffdf69'
      ctx.fillText(label, x, y + 12)
    }
    // Regional weather moves at a different speed from the ground.
    const zone = region(me.x, me.y)
    for (let j = 0; j < 42; j++) {
      const dx = (((j * 157 + Math.sin(t + j) * 7) % w) + w) % w
      const dy = (j * 67 + (zone === 3 ? 35 : 14) * t) % h
      const color = ['#fffeab', '#ffffb5', '#3efbff', '#fff', '#ffe656', '#98f683', '#eb83ff', '#ffb540'][
        zone
      ]
      ctx.globalAlpha = 0.38 + Math.sin(j + t * 2) * 0.3
      box(cx + dx, cy + (zone === 3 ? dy : h - dy), 2, zone === 2 ? 6 : 2, color)
    }
    ctx.globalAlpha = 1
    gems.forEach((g, i) => {
      if (collected.includes(i)) return
      const y = g.y - 5 + Math.sin(t * 3 + i) * 3
      box(g.x - 5, g.y + 2, 11, 3, '#23502977')
      for (let n = -3; n <= 3; n++) {
        const r = 7 - Math.abs(n) * 2
        box(g.x - r, y + n * 2, r * 2, 2, n > 0 ? '#7229bf' : '#bd57ff')
      }
      box(g.x - 2, y - 4, 3, 4, '#fdf1ff')
      box(g.x + 7, y - 6, 2, 2, '#fff')
    })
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
    for (let j = 0; j < 5; j++) {
      const x = cx + ((t * 27 + j * 107) % (w + 70)) - 35,
        y = cy + 20 + j * 19 + Math.sin(t + j) * 8
      box(x, y, 5, 3, '#202940')
      for (const s of [-1, 1]) {
        box(x + 1 + 4 * s, y - 1, 3, 2, '#ffffff')
        box(x + 1 + 7 * s, y + Math.sin(t * 8 + j) * 3 - 1, 4, 2, '#314775')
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
      '</div><div class="travel"><button class="shop-link" data-action="shop">Shop</button><span>' +
      jewel +
      '<b id="gems">' +
      balance +
      '</b></span><button data-action="map">' +
      plane +
      ' Map</button></div>' +
      '<div class="actions"><div class="nearby"></div>' +
      button('challenge', '<span></span>', 'swords') +
      '<div class="moves"><button data-action="run">Run <kbd>⇧</kbd></button><span class="tip">Tap to move <small>or use WASD</small></span><button data-action="ride" hidden>Ride</button><button data-action="fly">Fly <kbd>F</kbd></button></div></div>'
    scene = $('#map')
    ctx = scene.getContext('2d')
    resize()
    update(initial)
    buttons()
    function point(e) {
      goal = {
        x: me.sx + (e.clientX - innerWidth / 2) / scale,
        y: me.sy + (e.clientY - innerHeight / 2) / scale - 12,
      }
    }
    scene.onpointerdown = (e) => {
      point(e)
      if (cities.some((c) => Math.abs(c.x + 116 - goal.x) < 36 && Math.abs(c.y - 15 - goal.y) < 44)) {
        shop()
        return
      }
      if (npc && distance(goal, { x: npc.x, y: npc.y - 24 }) < 32) {
        resetInput()
        if (distance(me, npc) > 160) return toast('Move closer to Rune Bot')
        modal.innerHTML = panel(
          '<h2>Rune Bot</h2><p>Ready to practice? Defeat me to earn 5 gold. Equipped items will be used.</p>' +
            button('spar', 'Duel Rune Bot', 'swords') +
            button('dismiss', 'Back', 'back', 'plain')
        )
        modal.showModal()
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
        socket.emit('spar')
        break
      case 'invite':
        copy(location.origin + '/?room=' + area, 'Invite link')
        break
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
    if (key === 'e') act('challenge')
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
