# Sector UI API contract

The runtime is intentionally backend-agnostic. The demo data layer can work with
bundled fixtures, a single dashboard payload, or a resource-oriented REST API.

Client: `assets/js/api.js` (`window.Sector.api`).

## Success envelope

Every JSON success response should use the same shape:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "pageSize": 25,
    "total": 1284,
    "totalPages": 52
  },
  "requestId": "7f3c4b7e-8a4d-4d8b-a3f4-7d5e8a9c0b11"
}
```

- `data` — resource payload: object, array or `null`.
- `meta` — optional pagination/extra metadata.
- `requestId` — optional; the client also accepts `X-Request-Id`.

A plain payload without the envelope is still accepted for simple endpoints.

## Error envelope

Non-2xx responses must return:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Callsign is already in use.",
    "details": {
      "callsign": ["Already taken"]
    },
    "requestId": "7f3c4b7e-8a4d-4d8b-a3f4-7d5e8a9c0b11"
  }
}
```

The client maps this to `SectorApi.ApiError`:

```js
{
  name: "ApiError",
  message: "Callsign is already in use.",
  status: 422,
  code: "VALIDATION_FAILED",
  details: { callsign: ["Already taken"] },
  requestId: "…"
}
```

## Resource endpoints

`SectorData.connect(baseUrl)` expects:

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/transactions` | `page`, `pageSize`, `q`, `status`, `sort`, `dir` |
| GET | `/operators` | array of `{ name, initials, code }` or a map |
| GET | `/activity` | `page`, `pageSize`, `q`, `type`, `operator` |
| GET | `/notifications` | `page`, `pageSize`, `unread` |
| GET | `/charts` | map of chart datasets compatible with `data.js` |

Query parameters are appended by `Sector.api.get(path, query)`.

## Client usage

```js
Sector.api.configure({
  baseUrl: "https://api.example.test",
  token: sessionStorage.getItem("token"),
  timeout: 12000,
  retries: 2,
  onUnauthorized: () => location.assign("login.html")
});

const result = await Sector.api.get("transactions", {
  page: 1,
  pageSize: 25,
  q: "TRX-8432",
  sort: "amount",
  dir: "desc"
});

console.log(result.data, result.meta, result.requestId);
```

Mutations:

```js
await Sector.api.post("transactions", { operator: "K. VOSS", amount: 1200 });
await Sector.api.patch("transactions/TRX-8432", { status: "complete" });
await Sector.api.del("notifications/NTF-01");
```

`post`, `put`, `patch` and `delete` are available as `post`, `put`, `patch`
and `del`.

## Retry, timeout and abort

- GET/HEAD are retried on network errors, `408`, `429`, `500`, `502`, `503`, `504`.
- Retries use exponential backoff with jitter; default attempts: `2`.
- Mutations are not retried unless `retry: true` is passed explicitly.
- `timeout` aborts the request with `code: "TIMEOUT"`.
- Pass an `AbortSignal` as `signal` to cancel manually.
- Each request gets `X-Request-Id`; the response id is preserved on the result.

## Events

The client dispatches document events:

| Event | When |
| --- | --- |
| `sector:api-unauthorized` | HTTP 401 |
| `sector:api-forbidden` | HTTP 403 |
| `sector:api-rate-limited` | HTTP 429 |
| `sector:api-error` | other request failure |

The data layer dispatches:

| Event | When |
| --- | --- |
| `sector:data-loading` | dataset request started |
| `sector:data-loaded` | dataset applied and rendered |
| `sector:data-error` | dataset request failed (`detail.status`) |
| `sector:data-forbidden` | dataset request failed with 403 |
| `sector:data-rendered` | table/feed render completed |

## Data layer

```js
// Full dashboard payload or envelope
await SectorData.load("/api/dashboard");

// Resource-oriented API
await SectorData.connect("/api", {
  token: "…",
  query: { page: 1, pageSize: 100 }
});

// Inspect state
SectorData.state();
// { status: "ready", source: "connect", error: null, meta: { … } }
```

`SectorData.applyPayload(payload)` accepts the same shape and re-renders all
data-backed blocks without a network request.

## Auth and security

- Bearer mode: `Sector.api.setToken(token)` adds `Authorization: Bearer …`.
- Cookie mode: configure `credentials: "include"` and use server-side CSRF for
  mutations.
- Never store long-lived secrets in `localStorage`; prefer `sessionStorage`,
  HttpOnly cookies or an in-memory token.
- The strict CSP allows same-origin `connect-src`. For a remote API, extend it:

```text
connect-src 'self' https://api.example.test;
```

- Do not return stack traces, SQL or internal paths in production error bodies.
- Server-side validation is mandatory; client validation is only UX.

## Example fixtures

See `examples/api/` for dashboard and resource envelopes that can be served by
any static host or used in contract tests.
