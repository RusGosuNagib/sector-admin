# Performance

Current local Lighthouse (gzip dev server, mobile):

- dashboard: Performance 98, Accessibility 100;
- login: Performance 99, Accessibility 100.

## Budgets

`budgets.json` + `npm run perf:check` guard source CSS/JS size and page count.
Build output is tested by `tests/build.spec.js`. Add CI budget jobs from the QA
matrix before release.

## Techniques

- local WOFF2 subsets with preload for regular weights;
- lazy chart rendering via IntersectionObserver, reduced-motion support;
- server-mode table pagination keeps DOM small for large datasets;
- service worker caches only static assets, never authenticated API responses;
- print CSS and theme overrides are NOT loaded as blocking runtime work.

## Scaling

For 50k+ rows use server mode (`data-table-mode="server"`), downsampling for
charts and virtualized lists. For many widgets, lazy-mount via `Sector.mount` and
IntersectionObserver. Re-run Lighthouse with mobile throttling after changes to
fonts, charts or auth UI.
