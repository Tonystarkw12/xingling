import { WebSocketServer } from 'ws';

/**
 * xingling-game PvP relay server.
 *
 * Stateless turn relay: the two clients drive the turn state machine and this
 * server only assigns rooms/sides and forwards messages between the two
 * players of a room.
 *
 *   P1 = protagonist squad (creates the room, joins first)
 *   P2 = opposing team     (joins by room code, second to connect)
 *
 * Message types forwarded: ready, action (enemy intent), sync (protagonist
 * action spectate), end (match result). On disconnect the surviving player
 * is notified with opponentLeft.
 */

const PORT = Number(process.env.PORT ?? 8099);

/** @typedef {import('ws').WebSocket} WS */

const rooms = new Map(); // code -> { code, p1, p2 }

function genRoomCode() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  } while (rooms.has(code));
  return code;
}

/** @param {WS} ws @param {Record<string, unknown>} msg */
function send(ws, msg) {
  if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(msg));
}

/** @param {{code:string,p1?:any,p2?:any}} room @param {any} from @param {Record<string,unknown>} msg */
function relay(room, from, msg) {
  const peer = from.side === 'p1' ? room.p2 : room.p1;
  if (peer) send(peer.ws, msg);
}

function dropRoomIfEmpty(roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;
  if (!room.p1 && !room.p2) rooms.delete(roomCode);
}

const wss = new WebSocketServer({ port: PORT });

wss.on('connection', (ws) => {
  const player = { ws };

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }
    const type = msg.type;

    if (type === 'room') {
      const action = msg.action;
      if (action === 'create') {
        const code = genRoomCode();
        rooms.set(code, { code, p1: player });
        player.room = code;
        player.side = 'p1';
        send(ws, { type: 'room', room: code, side: 'p1' });
      } else if (action === 'join') {
        const code = msg.room;
        const room = rooms.get(code);
        if (!room || room.p2) {
          send(ws, { type: 'error', reason: '房间不存在或已满' });
          return;
        }
        room.p2 = player;
        player.room = code;
        player.side = 'p2';
        send(ws, { type: 'room', room: code, side: 'p2' });
        // Notify P1 that an opponent joined
        if (room.p1) send(room.p1.ws, { type: 'joined', room: code, side: 'p2' });
      }
      return;
    }

    // Subsequent messages require an assigned room/side.
    if (!player.room || !player.side) return;
    const room = rooms.get(player.room);
    if (!room) return;

    if (type === 'ready' || type === 'action' || type === 'sync' || type === 'end') {
      relay(room, player, msg);
    }
  });

  ws.on('close', () => {
    if (player.room) {
      const room = rooms.get(player.room);
      if (room) {
        if (player.side === 'p1') room.p1 = undefined;
        else room.p2 = undefined;
        // Notify the surviving opponent.
        const peer = player.side === 'p1' ? room.p2 : room.p1;
        if (peer) send(peer.ws, { type: 'opponentLeft', reason: 'opponent disconnected' });
        dropRoomIfEmpty(player.room);
      }
    }
  });
});

wss.on('listening', () => {
  console.log(`[xingling-relay] listening on ws://localhost:${PORT}`);
});
