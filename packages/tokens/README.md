# @sector-ui/tokens

Design tokens for the Sector UI component library: CSS custom properties
extracted from the Sector Admin template (`assets/css/base.css`,
`assets/css/themes.css`).

## Usage

```css
@import "@sector-ui/tokens/tokens.css";
```

Or in JS/TS entry points:

```ts
import "@sector-ui/tokens/tokens.css";
```

## Contents

- `:root` — dark theme surfaces, signal colors, typography, layout, z-index scale
- `[data-accent="cyan"|"red"|"green"]` — accent presets (default: yellow)
- `html[data-theme="light"]` — light theme token overrides

## Theming & white-label

Override any token in your own CSS — no component changes required:

```css
:root {
  --accent: #ff6a00;
  --panel: #101014;
}
```

Set the theme on `<html data-theme="light">` and the accent with
`<html data-accent="cyan">`.

## Sync

Generated from the template by `scripts/sync-styles.mjs`
(`npm run styles:sync`). Do not edit `src/tokens.css` by hand.