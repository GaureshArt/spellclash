import { randomInt } from 'node:crypto'
import { Duel, player } from './duel.js'

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const code = () => Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('')

export function attachRooms(io, timing, grace = 25000) {
  const rooms = new Map()

  function close(room, message) {
    room.stop()
    rooms.delete(room.code)
    for (const p of room.players) {
      clearTimeout(p.expiry)
      if (!p.socket) continue
      p.socket.data = {}
      p.socket.emit('closed', message)
    }
  }

  io.on('connection', socket => {
    const error = message => socket.emit('notice', message)
    function connect(room, p) {
      clearTimeout(p.expiry)
      p.socket = socket
      socket.data = { room, index: room.players.indexOf(p) }
      socket.emit('joined', { code: room.code, token: p.token })
      room.updatePresence()
    }

    socket.on('enter', data => {
      if (socket.data.room || !data) return
      const name = typeof data.name === 'string' && data.name.replace(/\s+/g, ' ').trim().slice(0, 14)
      const room = rooms.get(data.code)
      if (data.token) {
        const p = room?.players.find(p => p.token === data.token)
        if (!p || p.socket) return socket.emit('closed', 'Your session has ended.')
        return connect(room, p)
      }
      if (!name) return error('Choose a name first.')
      const p = player(name)
      if (data.mode === 'join') {
        if (!room) return error('Party not found. Check your code.')
        if (room.players.length === 2) return error('This party is full.')
        room.players.push(p)
        return connect(room, p)
      }
      if (!['create', 'practice'].includes(data.mode)) return
      let key = code()
      while (rooms.has(key)) key = code()
      const duel = new Duel(key, p, () => {
        duel.players.forEach(({ socket }, i) => socket?.emit('state', duel.view(i)))
      }, timing)
      rooms.set(key, duel)
      if (data.mode === 'practice') duel.players.push(player('Rune Bot', true))
      connect(duel, p)
      if (data.mode === 'practice') duel.ready(0)
    })

    socket.on('ready', () => socket.data.room?.ready(socket.data.index))
    socket.on('answer', data => socket.data.room?.answer(socket.data.index, data?.id, data?.option))
    socket.on('leave', () => {
      const { room, index } = socket.data
      if (!room) return
      room.players[index].socket = null
      socket.data = {}
      close(room, 'Your opponent left the party.')
    })
    socket.on('disconnect', () => {
      const { room, index } = socket.data
      if (!room) return
      const p = room.players[index]
      p.socket = null
      p.expiry = setTimeout(() => close(room, 'Your opponent disconnected.'), grace)
      room.updatePresence()
    })
  })
  return rooms
}
