# npm publishing (human-gated)

The package is prepared but **not published**. `package.json` keeps
`"private": true` so accidental `npm publish` is blocked until a maintainer
explicitly approves the release.

## Before publishing

1. Choose a free name/scope (`sector-ui` or `@scope/sector-ui`).
2. Remove `"private": true`.
3. Confirm metadata: `repository`, `homepage`, `bugs`, `author`, `license`.
4. `npm run release:check`, `npm run build`, `npm run pack:check`.
5. Inspect `npm pack --dry-run`: no tests, backlog, CI, secrets or screenshots.
6. Enable 2FA for maintainers.

## Trusted publishing

Use GitHub Actions OIDC instead of a long-lived `NPM_TOKEN`:

```yaml
permissions:
  contents: read
  id-token: write
steps:
  - uses: actions/checkout@v4
  - uses: actions/setup-node@v4
    with:
      node-version: 20
      registry-url: https://registry.npmjs.org
  - run: npm ci
  - run: npm test && npm run lint && npm run build
  - run: npm publish --provenance --access public
```

Provenance ties the tarball to the commit and CI workflow.

## Package profiles

- **template** — HTML pages + assets + docs + manifest/robots/sitemap + notices;
- **core** — only `assets/css`, `assets/js`, `assets/fonts`;
- optional `create-sector-admin` scaffolder.

## CDN

After publishing:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/sector-ui@1.0.7/assets/css/base.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/sector-ui@1.0.7/assets/js/app.js"></script>
```

Use SRI hashes from `dist/build.json` when loading from a CDN. Bump `VERSION`
in `sw.js` on every release.

## Security

- no postinstall scripts;
- `npm audit --omit=dev` and license/SBOM checks in release CI;
- never publish tokens, `.env`, `test-results` or local screenshots.
