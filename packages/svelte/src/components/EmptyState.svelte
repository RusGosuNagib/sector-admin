<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { EmptyStateProps } from "../types.js";
  import Content from "./Content.svelte";
  import Icon from "./Icon.svelte";

  let {
    icon,
    title,
    description,
    dashed = false,
    class: cls,
    children,
    ...rest
  }: EmptyStateProps = $props();
</script>

<!-- Empty-state placeholder (`.empty-state`), as used by tables/files. -->
<div class={classNames("empty-state", dashed && "dashed-box", cls)} {...rest}>
  {#if icon}
    <Icon name={icon} />
  {/if}
  {#if title != null}
    <strong><Content value={title} /></strong>
  {/if}
  {#if description != null}
    <p><Content value={description} /></p>
  {/if}
  {@render children?.()}
</div>