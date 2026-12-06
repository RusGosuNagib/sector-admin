# Components 2 — advanced lab

`components-2.html` is a separate, fully working lab for controls that are too
large for the base kit. Everything is vanilla JS, CSP-safe (no inline styles or
handlers) and keyboard accessible.

## Contents

| Area | Components |
| --- | --- |
| Forms | searchable combobox, multi-select tags, date picker, date range, range slider, number stepper, phone mask, OTP/PIN, password strength, rating, rich text, signature pad, image cropper |
| Navigation | ARIA tree, nested menu/submenu, multi-step wizard, carousel |
| Overlays | popover, context menu, bottom sheet, lightbox |
| Data | tree table, virtualized list, infinite scroll, inline edit, column resize, row grouping, filter builder, split panes |
| System | spinner, onboarding tour, cookie consent, chat widget, comment thread, pan/zoom map, audio + canvas feed player |

## Behaviour notes

- Combobox: filters on input, arrow keys move the active option, Enter selects,
  Escape closes, options are exposed as `role="listbox"` / `role="option"`.
- Date picker: one popover implementation supports single and range modes;
  ranges are inclusive and clicking a start after an end swaps the values.
- OTP: auto-advance, Backspace/Arrow keys and paste distribution.
- Signature and cropper use `<canvas>`; the crop preview is generated locally
  with `toDataURL()` (CSP `img-src 'self' data:`).
- Virtual list renders a window over 1 000 rows; infinite scroll appends in
  batches and stops at 60. Both keep the DOM small.
- Overlays restore focus, close on Escape/backdrop, and use fixed positioning,
  so panel `clip-path` corners cannot crop them.
- Cookie consent stores the choice in `localStorage` (`sector.c2.cookie`) and is
  the only persistence on the page.
- The tour highlights real page components and uses
  `scrollIntoView({ behavior: "instant" })` so it is not affected by the global
  smooth scrolling.

## Files

- `components-2.html`
- `assets/css/components-2.css`
- `assets/js/components-2.js`
- `tests/components2.spec.js`

## Testing

```bash
PW_PORT=4180 npx playwright test tests/components2.spec.js
```

The page is included in smoke, overflow and axe audits, in both dark and light
themes. Service workers are blocked in tests, so the media and map demos stay
deterministic.
