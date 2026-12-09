<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { PanelProps } from "../types.js";
  import Content from "./Content.svelte";

  let {
    title,
    meta,
    actions,
    noBody = false,
    class: cls,
    children,
    ...rest
  }: PanelProps = $props();

  const hasHead = $derived(
    title != null || meta != null || actions != null
  );
</script>

<!-- Content panel (`.panel` + `.panel__head` / `.panel__body`),
     the template's primary content container. `actions` wins over
     `meta` in the head. -->
<article class={classNames("panel", cls)} {...rest}>
  {#if hasHead}
    <div class="panel__head">
      {#if title != null}
        <h2 class="panel__title"><Content value={title} /></h2>
      {/if}
      {#if actions != null}
        <Content value={actions} />
      {:else if meta != null}
        <span class="mono dim"><Content value={meta} /></span>
      {/if}
    </div>
  {/if}
  {#if noBody}
    {@render children?.()}
  {:else}
    <div class="panel__body">{@render children?.()}</div>
  {/if}
</article>