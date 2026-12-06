# Backend integration recipes

Sector UI is static HTML/CSS/JS. Any backend can serve the files and expose the
JSON contracts in `docs/api.md`, `docs/auth.md`, `docs/tables.md` and
`docs/forms.md`.

## Express

```js
app.use(express.static("dist"));
app.get("/api/transactions", auth, (req, res) => {
  res.json({
    data: rows,
    meta: { page, pageSize, total, totalPages },
    requestId: req.id
  });
});
app.post("/api/operators", csrf, idempotency, upload.single("fUpload"), handler);
```

Serve `_headers`/`vercel.json` equivalents at the proxy.

## Laravel

- put the built site in `public/`;
- routes in `routes/api.php` with `auth:sanctum` and `can:` policies;
- return `{ data, meta, requestId }` resources;
- use FormRequest for 422 details, `Storage::putFile` for uploads;
- CSRF via `X-XSRF-TOKEN` or sanctum cookies; keep the same-origin CSP.

## Django

- `django.contrib.staticfiles` or WhiteNoise serves `dist/`;
- DRF pagination + exception handler matching the error envelope;
- `LoginView`/JWT + permission classes;
- `FileUploadParser`/multipart for forms;
- `django-csp` for headers.

## Rails

- `public/` serves the static build;
- `Api::BaseController` with `authenticate_by`/JWT and Pundit policies;
- `render json: { data:, meta:, requestId: }`;
- Strong Parameters map to 422 details;
- ActiveStorage for uploads.

## Supabase

- use Supabase Auth for sessions and RLS for row-level permissions;
- Edge Functions proxy uploads and search;
- map `data/meta` to the client envelope;
- keep the anon key public, never the service role key.

## Deployment

- Netlify/Cloudflare Pages: `_headers`;
- Vercel: `vercel.json`;
- nginx: headers in `README.md`;
- Docker: copy `dist/` into an nginx image;
- enable gzip/brotli and immutable caching for assets.

## Migration checklist

1. Replace local demo stores (`sector.*` localStorage) with API adapters.
2. Enable `SECTOR_CONFIG.auth` and route guards.
3. Wire `Sector.api` base URL and CSP `connect-src`.
4. Map server 422 details to form field names.
5. Add server-side pagination/sorting for tables.
6. Add audit logging for users, billing, mail and board mutations.
7. Run `npm test`, `npm run lint`, `npm run build`, axe/Lighthouse.
