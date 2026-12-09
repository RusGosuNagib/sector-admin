<script lang="ts">
  // Test-only harness: owns the bound value (two-way propagation is
  // observable via the data-testid="value" readout) and renders the three
  // standard panels as real children snippets.
  import Tabs from "./Tabs.svelte";
  import TabsPanel from "./TabsPanel.svelte";
  import type { ItemDescriptor } from "@sector-ui/core";

  let {
    items,
    onValueChange,
  }: {
    items: ItemDescriptor[];
    onValueChange?: (value: string) => void;
  } = $props();

  let value = $state("overview");
</script>

<Tabs bind:value {items} onValueChange={onValueChange}>
  <TabsPanel value="overview">Overview panel</TabsPanel>
  <TabsPanel value="specs">Specs panel</TabsPanel>
  <TabsPanel value="logs">Logs panel</TabsPanel>
</Tabs>
<span data-testid="value">{value}</span>
