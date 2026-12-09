<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { SegmentedProps } from "../types.js";

  let {
    items,
    value = $bindable(undefined),
    defaultValue,
    onValueChange,
    full = false,
    ariaLabel,
    class: cls,
    ...rest
  }: SegmentedProps = $props();

  // One-shot initialization (mirrors React's useState initial value and
  // Vue's setup-time ref): later `items`/`defaultValue` changes do not
  // reset the active segment.
  // svelte-ignore state_referenced_locally
  const firstEnabled =
    items.find((item) => !item.disabled)?.value ?? items[0]?.value ?? "";
  // Uncontrolled state; ignored while a `value` prop is passed.
  // svelte-ignore state_referenced_locally
  let internal = $state(defaultValue ?? firstEnabled);
  const active = $derived(value !== undefined ? value : internal);

  function select(next: string) {
    if (value === undefined) internal = next;
    else value = next; // write-through: `bind:value` propagates to the parent
    onValueChange?.(next);
  }
</script>

<!-- Segmented control (`.segmented > button.is-active`), as used for chart
     ranges and filters. `bind:value` wires the active segment two-way;
     `value` + `onvaluechange` mirror the React controlled API. -->
<div
  {...rest}
  role="group"
  aria-label={ariaLabel}
  class={classNames("segmented", full && "segmented--full", cls)}
>
  {#each items as item (item.value)}
    <button
      type="button"
      class={classNames(item.value === active && "is-active")}
      aria-pressed={item.value === active ? "true" : "false"}
      disabled={item.disabled}
      onclick={() => select(item.value)}
    >
      {item.label}
    </button>
  {/each}
</div>