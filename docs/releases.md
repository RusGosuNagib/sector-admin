# Release process

## Semver

- `MAJOR` — breaking HTML/JS API or markup changes;
- `MINOR` — new pages/components/features (backwards compatible);
- `PATCH` — fixes, copy, a11y/perf improvements.

## Checklist

1. `npm test`, `npm run test:a11y`, `npm run lint` green.
2. `npm run build` and inspect `dist/build.json`.
3. `npm run perf:check`, `npm run security:check`, `npm run brand:check`.
4. `npm run release:check` (version sync in package/brand/config/shell).
5. Update `CHANGELOG.md` and migration notes.
6. Tag `vX.Y.Z`, push, let CI build artifacts and (after human approval) publish.
7. Verify CDN/npm tarball and run smoke on the deployed demo.

## Rollback

Keep the previous dist artifact and git tag. Re-deploy the previous tag; service
worker `VERSION` must be bumped on every release so stale caches are removed.

## Support

Evergreen Chrome/Edge/Firefox/Safari; Node >=20.19 for tooling. Deprecations get
one minor release of notice and a migration note.
