# @sector-ui/styles

Base and component styles for Sector UI — the Sector Admin visual
language (industrial dark panels, cut corners, hazard stripes, scanlines)
packaged as plain CSS. No CSS framework required.

## Usage

```ts
import "@sector-ui/tokens/tokens.css"; // design tokens
import "@sector-ui/styles/styles.css"; // base + component styles
```

`dist/styles.css` is a flattened single file (bundled from `src/`).
Fonts (Chakra Petch, Share Tech Mono — SIL OFL 1.1) ship in `fonts/`
and are referenced relatively; no CDN, no network requests.

## Themes

- Dark is the default.
- Light: put `data-theme="light"` on `<html>`.
- Accents: `data-accent="yellow" | "cyan" | "red" | "green"` on `<html>`.
- Custom accents: override `--accent*` tokens (see `@sector-ui/tokens`).

Effects can be disabled with `fx-scan-off`, `fx-grid-off`,
`fx-motion-off` classes on `<html>` (respecting `prefers-reduced-motion`).

## Sync

Component CSS is synced from the standalone template by the repo script
`scripts/sync-styles.mjs` (`npm run styles:sync`). Classes are identical
to the template, so React/Vue/Svelte output looks exactly like Sector Admin.