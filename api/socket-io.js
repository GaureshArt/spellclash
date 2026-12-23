import { createServer } from 'node:http'
import { Server } from 'socket.io'
import { attachRooms } from '../server/rooms.js'

// Vercel serves this exported Node HTTP server as /api/socket-io. Vercel strips
// the function route prefix before passing the request to this server, so keep
// Socket.IO's default /socket.io path here. The browser uses the full public path.
const server = createServer()
const io = new Server(server, {
  serveClient: false,
  maxHttpBufferSize: 4096,
})

attachRooms(io)

export default server
