# sector-ui-vue

Vue 3 adapter for **Sector UI** — the industrial cyberpunk admin component
library. Every component renders the exact markup and class names of the
Sector admin template, so importing `@sector-ui/styles/styles.css` reproduces
the template's visual identity 1:1.

## Install

```bash
pnpm add sector-ui-vue @sector-ui/core @sector-ui/icons @sector-ui/styles
```

`vue` (>= 3.3) is a peer dependency. Styles ship separately in
`@sector-ui/styles` — import the bundle once in your app entry.

## Usage

```vue
<script setup>
import { Panel, Badge, Button } from "sector-ui-vue";
import "@sector-ui/styles/styles.css";
</script>

<template>
  <Panel title="Deploys" subtitle="Last 24 hours">
    <Badge tone="ok">healthy</Badge>
    <Button variant="primary" @click="deploy">Run deploy</Button>
  </Panel>
</template>
```

Stateful components use `v-model`:

```vue
<script setup>
import { ref } from "vue";
import { Tabs, TabsPanel } from "sector-ui-vue";

const active = ref("overview");
const items = [
  { value: "overview", label: "Overview" },
  { value: "logs", label: "Logs" },
];
</script>

<template>
  <Tabs v-model="active" :items="items" />
  <TabsPanel value="overview">…</TabsPanel>
</template>
```

### Per-component imports (tree-shaking)

Each component is also available as its own entry point:

```ts
import { Button } from "sector-ui-vue/components/Button";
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
| `Tabs`, `TabsPanel`, `Segmented`, `Dropdown`, `DropdownItem`, `DropdownLink`, `DropdownSeparator`, `DropdownHead`, `Tooltip` | Navigation |
| `Modal`, `Drawer`, `ToastProvider` / `useToast` | Overlays |

Subcomponents (`TabsPanel`, `DropdownItem`, …) are exported separately rather
than as compound members — the idiomatic Vue 3 shape.

## Controlled / uncontrolled

Stateful components support both controlled and uncontrolled usage:

- `Tabs`, `Checkbox`, `Switch`, `SwitchRow`, `Radio`, … — `v-model`
  (`modelValue`) with a `default*` prop for the uncontrolled initial value.
- `Dropdown` — `v-model:open` with a `defaultOpen`-style initial value.

## SSR

Portals (`Modal`, `Drawer`, toast stack) render only after mount, and browser
APIs are accessed behind guards, so server rendering is safe.

## License

MIT. Icon geometry follows the Feather / Lucide visual language — see
`@sector-ui/icons` for upstream notices.