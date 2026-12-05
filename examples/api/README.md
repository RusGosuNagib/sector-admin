# API fixtures

Static examples of the JSON envelopes documented in `docs/api.md`.

- `dashboard.json` — full dashboard payload in a `{ data, meta }` envelope.
- `transactions.json`, `operators.json`, `activity.json`, `notifications.json`, `charts.json` — resource responses for `SectorData.connect`.

Serve them with any static server, or map them behind real endpoints:

```js
await SectorData.load("/examples/api/dashboard.json");
// or
await SectorData.connect("/api");
```

For local contract tests run Playwright with `page.route("**/api/**", ...)`.
