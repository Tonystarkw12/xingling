/**
 * WebSocket relay address for the PvP online mode.
 *
 * Override via the VITE_WS_URL build env var (e.g. in .env or CI), otherwise
 * fall back to the local relay server (server/relay.ts, default port 8099).
 */
export const WS_URL: string =
  (import.meta.env.VITE_WS_URL as string | undefined) ?? 'ws://localhost:8099';
