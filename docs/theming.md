# Theming and white-label

## Token API

`assets/css/base.css` exposes the public token surface:

```text
--bg / --bg-2 / --panel / --panel-2 / --panel-3
--ink / --muted / --dim / --dim-decor
--line / --line-2
--accent / --accent-2 / --accent-soft / --accent-faint / --accent-line / --accent-wash / --accent-ink
--ok / --info / --warn / --danger (+ soft/line/wash)
--sidebar-w / --topbar-h / --shadow / --z-*
```

Component CSS must consume tokens instead of introducing new hardcoded colors.

## Theme modes

```js
window.SECTOR_CONFIG = {
  // "system" follows prefers-color-scheme, or force "dark" / "light"
};
```

The choice is stored in `sector.prefs.theme` (`system` by default). `prefs.js`
applies `data-theme` before first paint, so there is no flash.

Light overrides live in `assets/css/themes.css` (unlayered, loaded after the
component layers). It includes surfaces, checkboxes, charts, tables, terminal
panels and status chips. The audit test runs axe contrast on light theme for
dashboard, tables, settings, activity and notifications.

## White-label

`brand.json` is the build-time source:

```json
{
  "name": "SECTOR",
  "subtitle": "ADMIN SYSTEM",
  "version": "1.0.7",
  "accent": "#ffc400",
  "startUrl": "index.html",
  "domain": "https://rusgosunagib.github.io/sector-admin"
}
```

Runtime config is `SECTOR_CONFIG.brand` in `assets/js/config.js`:

```js
brand: {
  name: "SECTOR",
  subtitle: "ADMIN SYSTEM",
  version: "1.0.7",
  startUrl: "index.html",
  logo: "", // optional image URL; empty = built-in SVG
  favicon: "" // optional favicon URL
}
```

The shell reads name/subtitle/version/startUrl/logo at render time. `app.js`
applies a custom favicon when configured.

## Generating assets

```bash
npm run brand        # manifest, favicon.svg, OG cover, 192/512/maskable/apple icons
npm run brand:check  # validate brand.json only
```

The generator uses Playwright Chromium to render `og-cover.png` (1200×630) and
the icon set from `brand.json`. Keep `brand.json` and `SECTOR_CONFIG.brand`
in sync; the build step in item 51 can assert equality.

## Contact and contrast

- Custom accent colors derive soft/line/wash/ink tokens automatically.
- Low-contrast accent triggers a warning and safe ink selection.
- `prefers-contrast`, `forced-colors` and `prefers-reduced-transparency` apply to
  both themes.
- Light theme keeps the same semantic tokens; do not add light-only component
  colors unless they are tokens.
