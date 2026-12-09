<script lang="ts">
  import { getContext } from "svelte";
  import { classNames } from "@sector-ui/core";
  import { TABS_KEY, type TabsContextValue } from "../contexts.js";
  import type { TabsPanelProps } from "../types.js";

  let { value, class: cls, children, ...rest }: TabsPanelProps = $props();

  const ctx = getContext<TabsContextValue | null>(TABS_KEY) ?? null;
  // Outside of <Tabs> the panel renders as a visible `.tab-panel`
  // without generated ids (mirrors the React/Vue adapters).
  const isActive = $derived(ctx == null || ctx.value() === value);
</script>

<!-- Panel paired with a tab item via `value` (the item's `value`).
     Must be rendered inside `<Tabs>` (as its children snippet). -->
<div
  {...rest}
  id={ctx ? `${ctx.baseId}-panel-${value}` : undefined}
  role="tabpanel"
  aria-labelledby={ctx ? `${ctx.baseId}-tab-${value}` : undefined}
  hidden={!isActive}
  class={classNames("tab-panel", cls)}
>
  {@render children?.()}
</div>