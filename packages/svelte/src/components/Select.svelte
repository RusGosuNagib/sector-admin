<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { SelectProps } from "../types.js";

  let {
    value = $bindable(""),
    children,
    class: cls,
    ...rest
  }: SelectProps = $props();
</script>

<!-- Native select (`.select`) inside its positioning wrapper (`.select-wrap`),
     matching the template markup. Bind `value` for two-way binding. -->
<div class="select-wrap">
  <select {...rest} class={classNames("select", cls)} bind:value>
    {@render children?.()}
  </select>
</div>