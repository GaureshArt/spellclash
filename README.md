# Spell Clash

A multiplayer pixel-art exploration game with real-time trivia duels. Everyone sees the same eight-region fantasy world. No location permissions, map API keys, or accounts are needed.

## Run locally

Use Node.js 22.13 or newer and npm.

```sh
npm ci
npm run build
npm start
```

Open [localhost on port 3000](http://localhost:3000). For development, use `npm run dev` instead of the build and start commands. Both servers use `PORT` when set.

## Play together

1. Choose a name. **Enter World** opens the public realm for up to 40 players on the server. **Create Party** makes a private world for two.
2. Choose Highkeep or Neon City. In a party, click the six-character code to copy an invite link. The other player can follow the link or select **Join Party** and type the code.
3. Choose the same city for an immediate meeting, or use **Map** to find the other player. Gold marks your position. White marks other players. The nearest available opponent's distance and direction appear below the scene.
4. Approach within 95 world units and select **Duel**. The other player has 15 seconds to accept. Both characters stay still during the offer.
5. Each player starts with five hearts. Both get one attempt in 15 seconds. The first correct answer received by the server deals one damage. A wrong answer locks you out for the round. If both miss, neither takes damage. Win by reducing the opponent to zero HP.
6. Both players can agree to a rematch. Returning to the world ends the match for both and keeps their positions and remaining items.

Use **Practice vs Bot** for a quick solo duel. In the world, tap Rune Bot near a town square to practice with your items and earn five gold for a win.

| Action | Desktop | Touch |
| --- | --- | --- |
| Move | WASD, arrows or click | Tap or drag on the ground |
| Run | Hold Shift or click Run | Run |
| Fly | F | Fly |
| Ride after purchase | H | Ride |
| Open travel map | M | Map |
| Challenge nearest mage | E | Duel |
| Answer | 1–4 or click | Tap a choice |

## Places and items

The fixed map connects Tidehaven, Highkeep, Neon City, Frostpeak, Sunfields, Elderwood, Veil Ruins and Ember Hills. Walking, running and flying are free. Plane travel costs three gems. Tap **Shop** or a striped market stall to exchange 15 gold for three gems and buy items.

- Start with five gems and 30 gold. Each purple pickup grants one gem and two gold once per player. Completing a human duel awards both players five gold and the winner two gems.
- A horse costs four gems and stays with you for the session. A life potion costs two gems and restores one heart when you drop to one HP.
- Mist costs two gems and hides two opponent choices for the first three seconds of round two. The riddle curse costs three gems and replaces the opponent's round-three prompt with a harder arithmetic question.
- Spells and potions activate automatically once, including against the world bot. A potion can extend a match beyond five hits. There are no real-money transactions.

## Hosting and state

A link uses the address you opened. A localhost link works only on that computer. For two devices on the same LAN, open the host computer's LAN address on port 3000 before copying the invite. For remote play, deploy one long-running Node service using the build and start commands above, or the included Dockerfile. Serve it through an HTTPS host supporting Socket.IO, including WebSocket upgrades and HTTP polling. Share the public address.

The server holds positions, rooms, items, timers and balances in memory. A browser tab can reclaim its player within 25 seconds of disconnecting. Duels pause during that interval. Leaving deliberately, exceeding the grace period or restarting the server clears that player's session. A public deployment would need persistent identities and storage for permanent progress. Multiple replicas would require shared game state and routing.

## Development

- `npm test` checks deck integrity, timing, scoring, items and movement.
- `npm run test:e2e` exercises two independent browsers against a running server. Use a fresh local server for this test. Set `GAME_URL` to change its address and `CHROME_PATH` to choose Chrome. If Chrome is unavailable, install Playwright Chromium with `npx playwright install chromium`. Set `SNAPSHOTS` to an existing directory for screenshots.
- `npm run format` applies Prettier.

The client uses Vite, Three.js transforms, a custom orthographic voxel renderer and Canvas. The arena uses an original generated sky backdrop. Express and Socket.IO run the server. The public bundle excludes the question bank. Edit `server/questions.js` for trivia, `shared/map.js` for world coordinates and travel rules, and `shared/shop.js` for prices.
