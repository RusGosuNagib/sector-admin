# GitHub Pages deployment

Live URL: <https://rusgosunagib.github.io/sector-admin/>

Deployment uses a **`gh-pages` branch**, not GitHub Actions.

## Publish

```bash
npm run build
rm -rf /tmp/sector-pages && mkdir -p /tmp/sector-pages
cp -R dist/. /tmp/sector-pages/
cd /tmp/sector-pages
git init -b gh-pages
git add -A
git commit -m "deploy: $(node -p "require('../sector-admin/package.json').version")"
git remote add origin https://github.com/rusgosunagib/sector-admin.git
git push --force origin gh-pages
```

Then in GitHub: Settings → Pages → Deploy from a branch → `gh-pages` / `/ (root)`.

`.nojekyll` is generated into `dist/` so GitHub does not run Jekyll.

## Important

- GitHub Pages ignores `_headers` and `vercel.json`; strict CSP is not applied
  there. Use Netlify/Cloudflare/Vercel if response headers are required.
- All URLs are rooted at `/sector-admin/` via relative asset paths; canonical,
  OG, sitemap, robots and brand URLs are already updated.
- Service worker scope is `/sector-admin/`; bump `sw.js` `VERSION` on releases.
- The site is served from `gh-pages`, so `tests/` and `BACKLOG.md` are not public.
