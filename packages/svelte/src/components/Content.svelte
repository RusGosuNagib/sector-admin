<script lang="ts">
  import type { ContentProp } from "../types.js";

  /**
   * Renders a slot-like content prop: a plain string inline, or a
   * snippet via `{@render}`. Renders nothing when the value is nullish.
   * Internal helper — not part of the public API.
   */
  let { value }: { value?: ContentProp } = $props();
</script>

{#if typeof value === "string"}
  {value}
{:else if value != null}
  {@render value()}
{/if}