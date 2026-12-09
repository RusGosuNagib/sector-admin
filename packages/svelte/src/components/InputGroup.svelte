<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { InputGroupProps } from "../types.js";
  import Content from "./Content.svelte";

  let { addon, class: cls, children, ...rest }: InputGroupProps = $props();
</script>

<!-- Input fused with a leading addon (`.input-group`). The addon is text, a
     symbol or an icon; the default slot holds the input. -->
<div class={classNames("input-group", cls)} {...rest}>
  {#if addon != null}
    <span class="input-group__addon"><Content value={addon} /></span>
  {/if}
  {@render children?.()}
</div>