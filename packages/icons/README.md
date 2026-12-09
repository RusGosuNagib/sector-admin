# @sector-ui/icons

Framework-agnostic icon geometry for Sector UI. 71 inline SVG icons in the
Feather/Lucide visual language (see `THIRD_PARTY_NOTICES.md` in the repo
root for licenses). No runtime, no dependencies — render with any framework.

## Usage

```ts
import { ICON_PATHS, ICON_SVG_ATTRS, type IconName } from "@sector-ui/icons";

// React
<span className="ico">
  <svg {...ICON_SVG_ATTRS} dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] }} />
</span>;
```

The `sector-ui-react` package ships an `<Icon name="..." />` component on
top of this geometry.

## Sync

Generated from `assets/js/icons.js` by `scripts/extract-icons.mjs`
(`npm run icons:extract`). Do not edit `src/icons.ts` by hand.