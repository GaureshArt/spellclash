# Deploy Spell Clash on Render

Render is the simpler option for testing with a friend because this project already has one long-running Node server that serves the built game and Socket.IO together.

1. Push the latest project changes to GitHub.
2. In Render, choose **New → Web Service** and connect the GitHub repository.
3. Use these settings:
   - **Runtime:** Node
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
4. Create the service and wait for the deploy to finish. Open its `onrender.com` URL.
5. Open the URL in two browser windows, create a party in one, then join with the code in the other.

Do not set `VITE_SOCKET_PATH` on Render. The app will use the normal `/socket.io` endpoint on the same server. The server already listens on `0.0.0.0` and reads Render's `PORT` environment variable.

Render's Free service can spin down after 15 minutes without inbound traffic, so the first visit after idle can take a while. It also has a monthly shared allowance of 750 instance hours. WebSocket connections can be interrupted by restarts and deploys; reconnect and rejoin if that happens. See [Render's free instance limits](https://render.com/docs/free) and [WebSocket behavior](https://render.com/docs/websocket).
