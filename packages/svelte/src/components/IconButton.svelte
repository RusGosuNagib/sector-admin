<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { IconButtonProps } from "../types.js";
  import Icon from "./Icon.svelte";

  let { icon, label, small = false, class: cls, ...rest }: IconButtonProps = $props();
</script>

<!-- Icon-only control (`.icon-btn`), as used in panel heads and topbars. -->
<button
  {...rest}
  type="button"
  aria-label={label}
  class={classNames("icon-btn", small && "icon-btn--sm", cls)}
>
  <Icon name={icon} />
</button>
