import { nearbyRival, rivals } from '../shared/encounters.js'
import { wifiHost } from './invite.js'
import { purchase } from '../shared/shop.js'
import { randomInt } from 'node:crypto'
import { Duel, player } from './duel.js'
import { cities, advance, reach, distance, fare, gems, region } from '../shared/map.js'

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const code = () => Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('')
const idle = { x: 0, y: 0 }
const available = (p) => p.socket && !p.duel && !p.offer
const snapshot = ({ id, name, x, y, fly, run, ride, red, duel, socket }) => ({
  id,
  name,
  x,
  y,
  fly,
  run,
  ride,
  red,
  busy: !!duel,
  online: !!socket,
})
const notify = (p, msg) => p.socket?.emit('notice', msg)

export function attachRooms(io, timing, grace = 60000) {
  const realms = new Map()

  function broadcast(realm) {
    const list = realm.players.map(snapshot)
    for (const p of realm.players) if (!p.duel) p.socket?.emit('positions', list)
  }

  function wallet(p) {
    p.socket?.emit('wallet', {
      balance: p.balance,
      gold: p.gold,
      inventory: p.inventory,
      collected: [...p.collected],
    })
  }

  function explore(p) {
    p.duel = null
    p.move = idle
    p.socket?.emit('explore', { id: p.id, code: p.realm.code, players: p.realm.players.map(snapshot) })
    wallet(p)
  }

  function cancel(offer, msg) {
    if (!offer) return
    clearTimeout(offer.timer)
    for (const p of [offer.sender, offer.target]) {
      p.offer = null
      p.socket?.emit('offer', null)
      if (msg) notify(p, msg)
    }
  }

  function challenge(sender, target) {
    if (!target || sender === target || !available(sender) || !available(target))
      return notify(sender, 'Player unavailable')
    if (distance(sender, target) > reach) return notify(sender, 'Move closer to challenge')
    if (sender.cooldown > Date.now()) return notify(sender, 'Wait before challenging again')
    sender.cooldown = Date.now() + 4000
    const offer = { sender, target, id: crypto.randomUUID() }
    offer.timer = setTimeout(() => cancel(offer, 'Challenge expired'), 15000)
    for (const p of [sender, target]) {
      p.offer = offer
      p.move = idle
      p.socket.emit('offer', { id: offer.id, from: sender.name, to: target.name, incoming: p === target })
    }
  }

  function begin(a, b) {
    if (a.red && !b.red && !b.bot) [a, b] = [b, a]
    const duel = new Duel(
      a.realm.code,
      a,
      () => {
        if (duel.phase === 'over' && duel.paid !== duel.id && b.bot && duel.winner === 0) {
          duel.paid = duel.id
          a.gold += rivals[b.rival]?.gold ?? 5
        }
        if (duel.phase === 'over' && duel.paid !== duel.id && !b.bot) {
          duel.paid = duel.id
          duel.players[duel.winner].balance += 2
          for (const p of duel.players) p.gold += 5
        }
        duel.players.forEach((p, i) => p.socket?.emit('state', duel.view(i)))
      },
      timing,
      // Duels fought in Axiomoria draw on its mathematics deck.
      region(a.x, a.y)
    )
    duel.players.push(b)
    for (const p of duel.players) {
      p.duel = duel
      p.move = idle
      p.ready = true
    }
    duel.ready(0)
    broadcast(a.realm)
  }

  function end(duel, otherMessage, leaver) {
    duel.stop()
    for (const p of duel.players) {
      if (p.bot) continue
      explore(p)
      if (p !== leaver && otherMessage) notify(p, otherMessage)
    }
    broadcast(leaver.realm)
  }

  function remove(p) {
    clearTimeout(p.expiry)
    const realm = p.realm
    p.socket = null
    cancel(p.offer, 'Challenge canceled')
    realm.players = realm.players.filter((q) => q !== p)
    if (!realm.players.length) realms.delete(realm.key)
    if (realm.code === 'practice') p.duel?.stop()
    else if (p.duel) end(p.duel, 'Opponent left the duel', p)
    broadcast(realm)
  }

  // Direction is the only movement input. Position, speed, pickups, fares
  // and challenge eligibility are all resolved here.
  const loop = setInterval(() => {
    for (const realm of realms.values()) {
      let changed = false
      for (const p of realm.players) {
        if (!available(p) || (!p.move.x && !p.move.y)) continue
        advance(p, p.move, 0.05)
        if (Date.now() - p.lastInput > 750) p.move = idle
        changed = true
        gems.forEach((g, i) => {
          if (!p.collected.has(i) && distance(p, g) < 17) {
            p.collected.add(i)
            p.balance++
            p.gold += 2
            wallet(p)
          }
        })
      }
      if (changed) broadcast(realm)
    }
  }, 50)
  loop.unref()
  io.engine.on('close', () => clearInterval(loop))

  io.on('connection', (socket) => {
    let p
    socket.emit('serverInfo', { time: Date.now(), lan: wifiHost(socket.request) })
    const error = (message) => socket.emit('notice', message)
    function connect(member) {
      p = member
      clearTimeout(p.expiry)
      p.socket = socket
      socket.emit('joined', { code: p.realm.key, token: p.token })
      if (p.duel) p.duel.updatePresence()
      else explore(p)
      broadcast(p.realm)
    }

    socket.on('enter', (data) => {
      if (p || !data) return
      const name = typeof data.name === 'string' && data.name.replace(/\s+/g, ' ').trim().slice(0, 14)
      let realm = realms.get(data.code)
      if (data.token) {
        const saved = realm?.players.find((q) => q.token === data.token)
        if (!saved || saved.socket) return socket.emit('closed', 'Your session has ended.')
        return connect(saved)
      }
      if (!name) return error('Choose a name first.')
      if (!['join', 'create', 'public', 'practice'].includes(data.mode)) return
      if (data.mode === 'join') {
        if (!realm || realm.code === 'public' || realm.code === 'practice')
          return error('Party not found. Check your code.')
        if (realm.players.length >= 2) return error('This party is full.')
      } else {
        let key = code()
        while (realms.has(key)) key = code()
        if (data.mode === 'public') key = 'public'
        realm = realms.get(key) || { key, code: data.mode === 'practice' ? 'practice' : key, players: [] }
        if (realm.players.length >= 40) return error('World full. Create a party instead.')
        realms.set(key, realm)
      }
      const city = cities[Number.isInteger(data.city) ? data.city : 0] || cities[0]
      const peers = realm.players.filter((q) => distance(q, city) < 100).length
      const member = {
        ...player(name),
        realm,
        id: crypto.randomUUID(),
        balance: 5,
        gold: 30,
        inventory: {},
        ride: false,
        collected: new Set(),
        red: realm.players.length === 1 ? !realm.players[0].red : !!(realm.players.length % 2),
        x: city.x + ((peers % 5) - 1) * 30,
        y: city.y + Math.floor(peers / 5) * 26,
        move: idle,
        run: false,
        fly: false,
      }
      realm.players.push(member)
      connect(member)
      if (data.mode === 'practice') begin(member, player('Rune Bot', true))
    })
    socket.on('move', (data) => {
      if (!p || !available(p) || !data || !Number.isFinite(data.x) || !Number.isFinite(data.y)) return
      const changed = p.fly !== !!data.fly || p.run !== !!data.run
      p.fly = !!data.fly
      if (p.fly) p.ride = false
      p.run = !!data.run
      p.lastInput = Date.now()
      p.move = { x: Math.max(-1, Math.min(1, data.x)), y: Math.max(-1, Math.min(1, data.y)) }
      if (changed) {
        advance(p, idle, 0)
        broadcast(p.realm)
      }
    })
    socket.on('buy', (key) => {
      if (!p || !available(p)) return
      if (!purchase(p, key)) return error('Item unavailable or insufficient funds')
      wallet(p)
      socket.emit('bought', key)
    })
    socket.on('ride', () => {
      if (!p || !available(p) || !p.inventory.horse) return
      p.ride = !p.ride
      if (p.ride) p.fly = false
      broadcast(p.realm)
    })
    socket.on('travel', (index) => {
      if (!p || !available(p) || !Number.isInteger(index) || !cities[index]) return
      const place = cities[index]
      if (distance(p, place) < reach) return error('Already in ' + place.name)
      if (p.balance < fare) return error('Collect more gems or travel for free on foot')
      p.balance -= fare
      p.x = place.x + 30
      p.y = place.y
      p.move = idle
      p.fly = false
      wallet(p)
      socket.emit('arrival', index)
      broadcast(p.realm)
    })
    socket.on('spar', (key) => {
      if (!p || !available(p)) return
      const rival = nearbyRival(p, key, Date.now() / 1000)
      if (!rival) return error('Move closer to that mage.')
      const bot = player(rival.name, true)
      bot.rival = rival.key
      begin(p, bot)
    })
    socket.on('challenge', (id) => {
      if (p)
        challenge(
          p,
          p.realm.players.find((q) => q.id === id)
        )
    })
    socket.on('respond', (data) => {
      const offer = p?.offer
      if (!offer || data?.id !== offer.id) return
      const { sender, target } = offer
      if (!data.accept) return cancel(offer, p === target ? 'Challenge declined' : 'Challenge canceled')
      if (p !== target) return
      cancel(offer)
      if (distance(sender, target) <= reach && available(sender) && available(target)) begin(sender, target)
    })
    socket.on('ready', () => p?.duel?.ready(p.duel.players.indexOf(p)))
    socket.on('useItem', (key) => {
      if (!p?.duel) return
      const result = p.duel.useItem(p.duel.players.indexOf(p), key)
      if (typeof result === 'string') error(result)
    })
    socket.on('answer', (data) =>
      p?.duel?.answer(p.duel.players.indexOf(p), data?.id, data?.option, data?.text)
    )
    socket.on('return', () => {
      if (p?.duel && p.realm.code !== 'practice') end(p.duel, 'Opponent returned to the world', p)
    })
    socket.on('leave', () => {
      if (p) remove(p)
      p = null
    })
    socket.on('disconnect', () => {
      if (!p) return
      p.socket = null
      p.move = idle
      cancel(p.offer, 'Challenge canceled')
      p.expiry = setTimeout(() => remove(p), grace)
      p.duel?.updatePresence()
      broadcast(p.realm)
    })
  })
  return realms
}
