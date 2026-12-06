# Realtime transport

`assets/js/realtime.js` exposes `Sector.realtime`.

```js
Sector.realtime.connect({
  transport: "sse", // poll | sse | websocket
  endpoint: "/api/stream",
  interval: 5000,
  query: {},
  withCredentials: false,
  onData(detail) { console.log(detail.data); }
});
```

## Behaviour

- SSE: `EventSource`, reconnect with exponential backoff.
- WebSocket: reconnect on close, JSON parsing.
- Polling: `Sector.api.get` with `since` cursor and interval.
- Dedupe by event id / request id, `lastEventId` cursor.
- `pause()` / `resume()` / `stop()`.
- Pauses when `document.hidden`, resumes when visible.
- Emits `sector:realtime`, `sector:realtime:connected`, `:disconnected`, `:error`, `:paused`, `:stopped`.

## Demo

No page auto-connects by default. The dashboard’s live telemetry is a separate
deterministic demo (`Sector.live`). Connect realtime explicitly after auth/API is
configured.

## Production notes

- Send `Last-Event-ID`/`since` and dedupe server-side too.
- Enforce auth on the stream endpoint.
- Cap reconnect attempts and show an offline banner.
- Do not put tokens in WebSocket URLs when cookies can be used.
- Prefer SSE for one-way telemetry; WebSocket for bidirectional presence.
