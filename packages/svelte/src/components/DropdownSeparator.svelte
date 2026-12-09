<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { DropdownSeparatorProps } from "../types.js";

  let { class: cls, ...rest }: DropdownSeparatorProps = $props();
</script>

<!-- Dropdown separator (`.dropdown__sep`). -->
<div {...rest} class={classNames("dropdown__sep", cls)}></div>