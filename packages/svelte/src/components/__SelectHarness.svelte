<script lang="ts">
  import Select from "./Select.svelte";

  // Test-only harness: renders <Select> with real (multi-element) option
  // children — the implicit-snippet path real consumers use — and exposes the
  // two-way bound value so tests can assert both directions.
  let value = $state("b");
</script>

<Select bind:value>
  <option value="a">Alpha</option>
  <option value="b">Beta</option>
</Select>
<span data-testid="value">{value}</span>