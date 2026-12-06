# PWA and offline shell

- `manifest.webmanifest` — install metadata and generated icons.
- `sw.js` — versioned cache, precache shell, network-first navigation,
  stale-while-revalidate assets, old cache cleanup.
- `offline.html` — fallback page when a navigation cannot be served.
- Registration happens in `app.js` on http(s) only.

## Behaviour

1. Install caches the core CSS/JS/fonts/icons and `offline.html`.
2. Navigation requests hit the network first, then cache, then `offline.html`.
3. CSS and JS are network-first so theme/script updates are not served stale;
   they fall back to cache when offline.
4. Other static assets return cache immediately and refresh in the background.
5. Activate removes caches with older versions. If an updated worker takes
   control, the page reloads once so new CSS/JS are not mixed with old markup.
6. `playwright.config.js` blocks service workers in tests so the suite stays deterministic.

## Update policy

Bump `VERSION` in `sw.js` on every release. Call `registration.update()` from a
future “update available” toast. Do not cache authenticated API responses; the
worker only handles same-origin GET requests and never intercepts non-GET.

## Testing

`tests/pwa.spec.js` checks the manifest, icons/OG, sitemap and that `sw.js`
contains the offline fallback. Real offline navigation should be tested on a
preview deployment with HTTPS, because service workers require a secure origin
(or localhost).
