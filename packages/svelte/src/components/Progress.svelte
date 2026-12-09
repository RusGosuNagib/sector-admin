<script lang="ts">
  import { clamp, classNames } from "@sector-ui/core";
  import type { ProgressProps } from "../types.js";

  let {
    value,
    class: cls,
    style: styleAttr,
    ...rest
  }: ProgressProps = $props();

  const v = $derived(clamp(value, 0, 100));
</script>

<!-- Striped horizontal meter (`.meter > .meter__fill`). -->
<div
  {...rest}
  role="progressbar"
  aria-valuemin={0}
  aria-valuemax={100}
  aria-valuenow={v}
  class={classNames("meter", cls)}
  style={styleAttr}
>
  <i class="meter__fill" style="--v: {v}"></i>
</div>