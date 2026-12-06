# Distribution and production build

```bash
npm run build              # writes dist/ and dist/build.json
node scripts/build.mjs --out /tmp/sector
```

The zero-dependency build:

- copies runtime HTML/assets into `dist/`;
- strips CSS comments and collapses CSS whitespace;
- removes full-line JS comments (conservative, no minifier dependency);
- copies `_headers`, `vercel.json`, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`;
- writes `dist/build.json` with version, timestamp and SHA-256 prefixes per file.

`dist/` is generated and git-ignored. `npm pack`/CDN can be wired to `dist/` in
item 58. Real deployments can add brotli/gzip and immutable asset caching via
the hosting config.

## Cache strategy

- HTML: network-first or short cache;
- hashed/static assets: `public, max-age=31536000, immutable` (hosting config);
- fonts: long cache;
- API: never cache auth data.

## Verify

`node scripts/build.mjs --out /tmp/sector` is used by the build test. It checks
that HTML, CSS/JS and `build.json` exist and that CSS is smaller than the source.
