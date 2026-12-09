<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { TextareaProps } from "../types.js";

  let {
    value = $bindable(""),
    rows,
    cols,
    class: cls,
    ...rest
  }: TextareaProps = $props();
</script>

<!-- Template multi-line input: `.textarea`. Bind `value` for two-way binding. -->
<textarea {...rest} {rows} {cols} class={classNames("textarea", cls)} bind:value></textarea>