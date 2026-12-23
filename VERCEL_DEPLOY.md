# Deploying Spell Clash on Vercel

## Deploy the site

1. Push this project to a GitHub repository.
2. In Vercel, choose **Add New → Project**, import that GitHub repository, and select **Deploy**.
3. In **Project Settings → Environment Variables**, add `VITE_SOCKET_PATH` with the value `/api/socket-io/socket.io` for Production and Preview. Vercel reads `vercel.json`: it runs `npm run build`, serves the Vite output from `dist`, and exposes the Socket.IO function at `/api/socket-io`.
4. Open the deployment URL. The frontend connects to `/api/socket-io/socket.io` over WebSocket. Local development still uses the existing Express/Vite server.

The path variable matters: Vercel mounts the function beneath `/api/socket-io`, while the Socket.IO server inside the function uses its normal `/socket.io` path.

## Multiplayer limitation to know before inviting a friend

The Vercel endpoint and WebSocket handshake are configured, but the current game keeps rooms, player presence, movement and duel timers in process memory (`server/rooms.js`). Vercel can place each player's WebSocket on a different function instance, and those instances do not share that memory. This means a party can work when both connections land on one instance, but a friend invite is not dependable across instances. Vercel also closes a function connection at its duration limit (300 seconds on Hobby), which reconnects the client but loses that instance's in-memory rooms.

Adding a Redis Socket.IO adapter alone would share broadcasts, but it would not share the game's room and duel state. Reliable public multiplayer needs the room state and duel timing moved to a shared store/room coordinator as well. Do not treat a successful Vercel page load as proof that cross-instance parties are ready.

## Try the current Vercel build

After deploying, open the Vercel URL in two browser windows and try a party code. If the second player sees “Party not found,” or the party resets after a reconnect, the connections reached different instances or the function restarted. The static site and WebSocket route are working in that case; shared multiplayer state still needs to be added.
