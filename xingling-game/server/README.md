# xingling-game PvP relay

Minimal WebSocket relay for xingling-game 联机对战 (PvP: 主角团 vs 对面).

Stateless turn relay: the two clients drive the turn state machine and this
server only assigns rooms/sides and forwards messages between the two players
of a room.

- **P1** = 主角团 (creates the room, joins first)
- **P2** = 对面 (joins by room code, second to connect)

Forwarded message types: `ready`, `action` (enemy intent), `sync`
(protagonist action spectate), `end` (match result). On disconnect the
surviving player is notified with `opponentLeft`.

## Run

```bash
cd server
npm install
npm start          # default port 8099
PORT=9000 npm start # custom port
```

Client connects to `ws://localhost:8099` (override with the `VITE_WS_URL`
build env var). No build step; plain ESM.
