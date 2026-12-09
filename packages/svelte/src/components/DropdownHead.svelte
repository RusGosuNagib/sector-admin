<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { DropdownHeadProps } from "../types.js";

  let { class: cls, children, ...rest }: DropdownHeadProps = $props();
</script>

<!-- Dropdown head (`.dropdown__head`) — section label above the items. -->
<div {...rest} class={classNames("dropdown__head", cls)}>
  {@render children?.()}
</div>