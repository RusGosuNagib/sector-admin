# Observability

`Sector.observe` captures sanitized errors, breadcrumbs and optional reports.

```js
Sector.observe.configure({
  enabled: true,
  endpoint: "/api/events",
  sampleRate: 1,
  reporter: (payload) => console.log(payload) // optional custom sink
});

Sector.observe.breadcrumb("checkout:start", { step: 1 });
Sector.observe.capture(error, { source: "form" });
```

## Behaviour

- `capture` deduplicates repeated messages, samples by `sampleRate` and keeps a
  bounded stack trace.
- `breadcrumb` keeps the last 20 entries.
- Reports include URL, user agent, status/code and the last 10 breadcrumbs.
- Tokens/passwords/authorization/cookies are redacted recursively.
- If no reporter is configured, reports POST to `endpoint` through `Sector.api`.
- API errors (`sector:api-error`), `window.error` and `unhandledrejection` are captured automatically.
- Reporting never blocks or breaks the UI; failures are swallowed.

## Privacy

Do not send PII, raw request bodies or secrets. Prefer a server-side relay that
strips fields again. `enabled: false` disables network reporting entirely.

## Production

- Wire `endpoint` to an internal collector/Sentry relay.
- Add sampling and rate limits.
- Add a `requestId`/correlation id from `Sector.api`.
- Keep CSP `connect-src` restricted to the collector origin.
