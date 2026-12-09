<script lang="ts">
  import { classNames, createId } from "@sector-ui/core";
  import { setContext } from "svelte";
  import { TABS_KEY, type TabsContextValue } from "../contexts.js";
  import type { TabsProps } from "../types.js";

  let {
    items,
    value = $bindable(undefined),
    defaultValue,
    onValueChange,
    class: cls,
    children,
    ...rest
  }: TabsProps = $props();

  const baseId = createId("tabs");
  // One-shot initialization (mirrors React's useState initial value and
  // Vue's setup-time ref): later `items`/`defaultValue` changes do not
  // reset the active tab.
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

  setContext<TabsContextValue>(TABS_KEY, {
    value: () => active,
    select,
    baseId,
  });

  function onKeyDown(event: KeyboardEvent) {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();

    const enabled = items.filter((item) => !item.disabled);
    if (enabled.length === 0) return;
    const index = enabled.findIndex((item) => item.value === active);
    let nextIndex: number;
    if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = enabled.length - 1;
    else if (event.key === "ArrowRight")
      nextIndex = (index + 1) % enabled.length;
    else nextIndex = (index - 1 + enabled.length) % enabled.length;

    const next = enabled[nextIndex]!;
    select(next.value);
    // Avoid CSS.escape (not available in every DOM env); match by id instead.
    const nextId = `${baseId}-tab-${next.value}`;
    const root = event.currentTarget as HTMLElement;
    const button = Array.from(
      root.querySelectorAll<HTMLButtonElement>("button[role='tab']")
    ).find((el) => el.id === nextId);
    button?.focus();
  }
</script>

<!-- Tab list (`.tabs[role=tablist] > button.tab[role=tab]`). `bind:value`
     wires the active tab two-way; `value` + `onvaluechange` mirror the
     React controlled API. Render `TabsPanel` children in the default
     snippet — they hide/show with the active tab. Arrow keys and Home/End
     navigate the tablist (disabled tabs are skipped). -->
<div
  {...rest}
  role="tablist"
  class={classNames("tabs", cls)}
  onkeydown={onKeyDown}
>
  {#each items as item (item.value)}
    <button
      type="button"
      id={`${baseId}-tab-${item.value}`}
      role="tab"
      class={classNames("tab", item.value === active && "is-active")}
      aria-selected={item.value === active ? "true" : "false"}
      aria-controls={`${baseId}-panel-${item.value}`}
      tabindex={item.value === active ? 0 : -1}
      disabled={item.disabled}
      onclick={() => select(item.value)}
    >
      {item.label}
    </button>
  {/each}
</div>
{@render children?.()}