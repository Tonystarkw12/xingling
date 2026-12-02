import { WS_URL } from './config';

/** Networked action payloads exchanged during a PvP match. */
export interface NetMessage {
  type: 'room' | 'ready' | 'action' | 'sync' | 'end' | 'opponentLeft' | 'error' | 'joined';
  room?: string;
  side?: 'p1' | 'p2';
  /** Room create/join sub-command. */
  action?: 'create' | 'join';
  /** PvP action chosen by the remote opponent (enemy intent). */
  unitId?: string;
  skillId?: string;
  targetId?: string;
  result?: 'win' | 'lose';
  reason?: string;
  /** P1 state snapshot (type: 'sync'). Free-form, typed loosely here. */
  units?: unknown[];
  turn?: number;
  phase?: 'player' | 'enemy';
  activePlayerId?: string;
  [key: string]: unknown;
}

export type NetEvent =
  | 'connect'
  | 'disconnect'
  | 'room'
  | 'joined'
  | 'ready'
  | 'action'
  | 'sync'
  | 'end'
  | 'opponentLeft'
  | 'error';

type Listener = (msg: NetMessage) => void;

/**
 * NetClient — WebSocket client for the PvP relay.
 *
 * Thin wrapper over a WebSocket: connection state, room create/join, action
 * and sync payloads, and listener registration. The relay server assigns side
 * (p1 = protagonist squad, p2 = opposing team) by join order.
 */
export class NetClient {
  private ws?: WebSocket;
  private listeners = new Map<NetEvent, Set<Listener>>();
  private connected = false;
  private url = WS_URL;
  /** Messages sent before the socket is OPEN, flushed in order on connect. */
  private pending: string[] = [];

  /** Override the relay URL (e.g. from a lobby input). */
  setUrl(url: string): void {
    this.url = url;
  }

  get isConnected(): boolean {
    return this.connected;
  }

  connect(): void {
    if (this.ws && (this.connected || this.ws.readyState === WebSocket.CONNECTING)) return;
    try {
      this.ws = new WebSocket(this.url);
    } catch (err) {
      this.emit('error', { type: 'error', reason: String(err) });
      return;
    }
    this.ws.onopen = () => {
      this.connected = true;
      this.emit('connect', { type: 'room' });
      // The lobby may call createRoom()/joinRoom() immediately after connect().
      // Flush those now instead of silently dropping them while CONNECTING.
      const queued = this.pending.splice(0);
      queued.forEach((data) => this.ws?.send(data));
    };
    this.ws.onclose = () => {
      this.connected = false;
      this.pending = [];
      this.emit('disconnect', { type: 'opponentLeft', reason: 'disconnected' });
    };
    this.ws.onerror = () => {
      this.emit('error', { type: 'error', reason: 'websocket error' });
    };
    this.ws.onmessage = (ev: MessageEvent) => {
      let msg: NetMessage;
      try {
        msg = JSON.parse(ev.data as string) as NetMessage;
      } catch {
        return;
      }
      this.emit(msg.type as NetEvent, msg);
    };
  }

  disconnect(): void {
    this.ws?.close();
    this.ws = undefined;
    this.connected = false;
    this.pending = [];
  }

  /** Create a room (becomes P1, protagonist squad). */
  createRoom(): void {
    this.send({ type: 'room', action: 'create' });
  }

  /** Join an existing room by code (becomes P2, opposing team). */
  joinRoom(room: string): void {
    this.send({ type: 'room', room, action: 'join' });
  }

  /** Announce readiness to start. */
  sendReady(): void {
    this.send({ type: 'ready' });
  }

  /** Send a PvP enemy intent action (P2 → P1). */
  sendAction(unitId: string, skillId: string, targetId: string): void {
    this.send({ type: 'action', unitId, skillId, targetId });
  }

  /** Broadcast P1 protagonist action to the opponent (spectate sync). */
  sendSync(payload: Record<string, unknown>): void {
    this.send({ type: 'sync', ...payload });
  }

  /** Broadcast match end result to the opponent. */
  sendEnd(result: 'win' | 'lose'): void {
    this.send({ type: 'end', result });
  }

  private send(msg: NetMessage): void {
    const data = JSON.stringify(msg);
    if (!this.ws) return;
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(data);
    } else if (this.ws.readyState === WebSocket.CONNECTING) {
      this.pending.push(data);
    }
  }

  on(event: NetEvent, cb: Listener): void {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(cb);
  }

  off(event: NetEvent, cb: Listener): void {
    this.listeners.get(event)?.delete(cb);
  }

  clearListeners(): void {
    this.listeners.clear();
  }

  private emit(event: NetEvent, msg: NetMessage): void {
    this.listeners.get(event)?.forEach((cb) => cb(msg));
  }
}

/** Shared NetClient instance, used by the lobby and the battle scene. */
export const netClient = new NetClient();
