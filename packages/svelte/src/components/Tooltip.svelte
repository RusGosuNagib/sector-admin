<script lang="ts">
  import type { TooltipProps } from "../types.js";

  let { tip, children }: TooltipProps = $props();
</script>

<!-- CSS-only tooltip: the stylesheet renders `data-tip` through
     `[data-tip]::after` (hover/focus-visible). Svelte cannot inject
     attributes into an arbitrary child element (unlike the clone-based
     React/Vue adapters), so the native equivalent is a `data-tip`
     wrapper around the snippet content. -->
{#if children}
  <span data-tip={tip}>{@render children()}</span>
{/if}