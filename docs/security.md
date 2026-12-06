# Production security

## Headers

CSP, `nosniff`, `Referrer-Policy`, `Permissions-Policy`,
`frame-ancestors 'none'` and COOP are shipped in:

- `_headers` (Netlify/Cloudflare Pages);
- `vercel.json`;
- `scripts/serve.mjs` (preview);
- README nginx snippet.

CSP has no `unsafe-inline`/`unsafe-eval`. Inline styles are replaced with
`data-var` + CSSOM; inline scripts/event handlers are forbidden and checked by
`security-check`.

## Auth and CSRF

- use HttpOnly/SameSite cookies or in-memory bearer tokens;
- CSRF token in `<meta name="csrf-token">` is sent as `X-CSRF-Token` on mutations;
- rotate sessions, expire idle sessions, revoke tokens on deactivate;
- enforce authorization server-side; UI hiding is not security.

## API safety

- idempotency keys for mutations;
- validation and 422 mapping on the server;
- rate limiting, request size limits, upload MIME/size checks;
- no stack traces or SQL in error bodies;
- audit log for privileged actions.

## Supply chain

```bash
npm audit --omit=dev
npm run security:check
```

`security.txt` lives in `.well-known/security.txt`. Add SBOM generation and
dependency/license scanning in the release pipeline (item 57/58).

## Threat model

Primary risks: XSS through data rendering, token leakage, CSRF, permissive CSP,
unsafe uploads, IDOR in demo API adapters, cache leakage of private responses.
Use server-side RBAC, output escaping (the template uses textContent/esc), strict
CSP, CSRF and a service worker that never caches authenticated API responses.
