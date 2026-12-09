# sector-ui-react

React adapter for **Sector UI** — the industrial cyberpunk admin component
library. Every component renders the exact markup and class names of the
Sector admin template, so importing `sector-ui-react/styles.css` reproduces
the template's visual identity 1:1.

## Install

```bash
pnpm add sector-ui-react @sector-ui/core @sector-ui/icons
```

`react` and `react-dom` (>= 18) are peer dependencies.

## Usage

```tsx
import { Button, Panel, Badge } from "sector-ui-react";
import "sector-ui-react/styles.css";

export function Demo() {
  return (
    <Panel title="Deploys" subtitle="Last 24 hours">
      <Badge tone="ok">healthy</Badge>
      <Button variant="primary" onClick={() => {}}>
        Run deploy
      </Button>
    </Panel>
  );
}
```

### Per-component imports (tree-shaking)

Each component is also available as its own entry point:

```tsx
import { Button } from "sector-ui-react/components/Button";
```

### Theme & accent

Theming is CSS-driven — set attributes on `<html>`:

```html
<html data-theme="light" data-accent="cyan">
```

Accents: `yellow` (default), `cyan`, `red`, `green`. FX toggles: add
`fx-scan-off`, `fx-grid-off`, `fx-motion-off` to disable scanlines / grid /
motion.

## Components

| Component | Purpose |
|---|---|
| `Icon`, `IconGlyph` | Inline SVG icons (`IconGlyph` is the bare `<svg>`) |
| `Button`, `IconButton` | Actions |
| `Badge`, `Chip`, `Avatar` | Status & identity |
| `Panel`, `Stat`, `EmptyState`, `Divider`, `Text` | Layout & typography |
| `Alert`, `Spinner`, `Skeleton`, `Progress`, `CircularProgress` | Feedback |
| `Input`, `Textarea`, `Select`, `FormField`, `InputGroup` | Forms |
| `Checkbox`, `Radio`, `RadioCard`, `Switch`, `SwitchRow` | Selection |
| `Tabs`, `Segmented`, `Dropdown`, `Tooltip` | Navigation |
| `Modal`, `Drawer`, `ToastProvider`/`useToast` | Overlays |

## Controlled / uncontrolled

Stateful components (`Tabs`, `Dropdown`, `Checkbox`, `Switch`, `SwitchRow`, …)
support both controlled (`value` + `onValueChange`) and uncontrolled
(`defaultValue`) usage.

## SSR

Portals (`Modal`, `Drawer`, toast stack) render only after mount, and browser
APIs are accessed behind guards, so server rendering is safe.

## License

MIT. Icon geometry follows the Feather / Lucide visual language — see
`@sector-ui/icons` for upstream notices.
