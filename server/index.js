import express from 'express'
import { createServer } from 'node:http'
import { Server } from 'socket.io'
import { attachRooms } from './rooms.js'

const app = express()
const server = createServer(app)
attachRooms(new Server(server, { serveClient: false, maxHttpBufferSize: 4096 }))

if (process.argv.includes('--dev')) {
  const { createServer: vite } = await import('vite')
  const dev = await vite({ server: { middlewareMode: true, hmr: { server } } })
  app.use(dev.middlewares)
} else {
  app.use(express.static('dist'))
}

const port = Number(process.env.PORT || 3000)
server.listen(port, '0.0.0.0', () => console.log('Spell Clash running at http://localhost:' + port))
