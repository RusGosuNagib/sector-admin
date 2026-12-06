# QA strategy

Default suite:

```bash
npm test              # Chromium, 255 tests
PW_PORT=4180 npm test # alternate port if 4173 is busy
npm run test:a11y     # axe + modes
npm run lint          # HTML/CSS/JS/content
npm run build         # dist + build.json
```

Full browser matrix (optional):

```bash
npx playwright install firefox webkit
PW_ALL_BROWSERS=1 npm test
```

## Coverage areas

- smoke/render/console errors for every page;
- shell, settings drawer, modals and focus traps;
- tables (client + server), forms, charts, search, auth/RBAC;
- i18n, theme/light contrast, print, PWA metadata, build;
- API/realtime/observability contract tests;
- content lint against brand/IP strings.

## Contract and visual tests

- route-mocked API envelopes for table/forms/search/realtime;
- build determinism and artifact hashes;
- axe color-contrast on main pages in dark and light themes;
- PDF generation for invoices/tables;
- visual snapshots can be added with `expect(page).toHaveScreenshot()`.

## Release gates

1. `npm test` and `npm run test:a11y` green.
2. `npm run lint` green.
3. `npm run build` produces `dist/build.json` matching package version.
4. Lighthouse ≥ 95 performance and accessibility on dashboard/login.
5. `npm pack --dry-run` contents reviewed (item 58).
