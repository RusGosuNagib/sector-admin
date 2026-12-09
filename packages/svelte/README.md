# sector-ui-svelte

Svelte 5 adapter for **Sector UI** — the industrial cyberpunk admin component
library. Every component renders the exact markup and class names of the
Sector admin template, so importing `@sector-ui/styles/styles.css` reproduces
the template's visual identity 1:1.

## Install

```bash
pnpm add sector-ui-svelte @sector-ui/core @sector-ui/icons @sector-ui/styles
```

`svelte` (^5.0.0) is a peer dependency. Styles ship separately in
`@sector-ui/styles` — import the bundle once in your app entry.

## Usage

```svelte
<script>
  import { Panel, Badge, Button } from "sector-ui-svelte";
  import "@sector-ui/styles/styles.css";

  function deploy() {}
</script>

<Panel title="Deploys" subtitle="Last 24 hours">
  <Badge tone="ok">healthy</Badge>
  <Button variant="primary" onclick={deploy}>Run deploy</Button>
</Panel>
```

Stateful components use `bind:` (runes):

```svelte
<script>
  import { Tabs, TabsPanel } from "sector-ui-svelte";

  let active = $state("overview");
  const items = [
    { value: "overview", label: "Overview" },
    { value: "specs", label: "Specs" },
    { value: "logs", label: "Logs" },
  ];
</script>

<Tabs bind:value {items}>
  <TabsPanel value="overview">Overview panel</TabsPanel>
  <TabsPanel value="specs">Specs panel</TabsPanel>
  <TabsPanel value="logs">Logs panel</TabsPanel>
</Tabs>
```

### Per-component imports (tree-shaking)

Each component is also available as its own entry point:

```ts
import Button from "sector-ui-svelte/components/Button";
```

(Svelte components are default exports; the `exports` map appends the
`.svelte` extension, so import the bare name.)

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
| `Tabs`, `TabsPanel`, `Segmented`, `Dropdown`, `DropdownItem`, `DropdownLink`, `DropdownSeparator`, `DropdownHead`, `Tooltip` | Navigation |
| `Modal`, `Drawer`, `ToastProvider` / `useToast`, `createFocusTrap` | Overlays |

Subcomponents (`TabsPanel`, `DropdownItem`, …) are exported separately rather
than as compound members. Content props accept `string | Snippet` and render
through an internal `Content` component.

## Controlled / uncontrolled

Stateful components use `$bindable()` props with native `bind:` directives:

- `Tabs`, `Segmented` — `bind:value`; a `value` + `onValueChange` pair also
  mirrors the controlled shape.
- `Dropdown`, `Modal`, `Drawer` — `bind:open`.

> **Dropdown ARIA note:** Svelte cannot inject `aria-haspopup` /
> `aria-expanded` into an arbitrary trigger snippet (React/Vue clone the
> trigger). Add those attributes to your trigger element yourself.

## SSR

Portals (`Modal`, `Drawer`, toast stack) render only after mount, and browser
APIs are accessed behind guards, so server rendering is safe.

## License

MIT. Icon geometry follows the Feather / Lucide visual language — see
`@sector-ui/icons` for upstream notices.