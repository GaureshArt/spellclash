import { createServer } from 'node:http'
import { Server } from 'socket.io'
import { attachRooms } from '../server/rooms.js'

// Vercel serves this exported Node HTTP server as /api/socket-io. The Socket.IO
// path is configured explicitly so the browser upgrades directly to WebSocket.
const server = createServer()
const io = new Server(server, {
  path: '/api/socket-io/socket.io',
  serveClient: false,
  maxHttpBufferSize: 4096,
  transports: ['websocket'],
})

attachRooms(io)

export default server
