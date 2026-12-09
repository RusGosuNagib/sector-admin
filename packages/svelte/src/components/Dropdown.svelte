<script lang="ts">
  import { setContext } from "svelte";
  import { classNames } from "@sector-ui/core";
  import { DROPDOWN_KEY, type DropdownContextValue } from "../contexts.js";
  import type { DropdownProps } from "../types.js";

  let {
    trigger,
    open = $bindable(false),
    onOpenChange,
    small = false,
    class: cls,
    children,
    onclick,
    ...rest
  }: DropdownProps = $props();

  let rootEl = $state<HTMLElement | null>(null);

  function setOpen(next: boolean) {
    open = next; // write-through: `bind:open` propagates to the parent
    onOpenChange?.(next);
  }

  // Root-level click delegation: Svelte cannot clone an arbitrary trigger
  // snippet and merge a handler into it (the React/Vue adapters can), so the
  // toggle lives on the root — clicks inside the panel belong to the items.
  function onRootClick(
    event: MouseEvent & { currentTarget: EventTarget & HTMLDivElement }
  ) {
    onclick?.(event);
    const panel = rootEl?.querySelector(".dropdown__panel");
    if (
      panel != null &&
      event.target instanceof Node &&
      panel.contains(event.target)
    ) {
      return;
    }
    setOpen(!open);
  }

  $effect(() => {
    if (!open) return;

    function onPointerDown(event: Event) {
      const root = rootEl;
      if (root != null && !root.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      // React/Vue refocus the `[aria-haspopup]` trigger; Svelte cannot
      // inject that attribute into an arbitrary trigger snippet, so fall
      // back to the first element child (the trigger).
      const triggerEl = rootEl?.firstElementChild;
      if (triggerEl instanceof HTMLElement) triggerEl.focus();
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  });

  setContext<DropdownContextValue>(DROPDOWN_KEY, {
    close: () => setOpen(false),
  });
</script>

<!-- Dropdown menu (`.dropdown` + always-mounted `.dropdown__panel` that the
     stylesheet reveals via `.is-open`). The trigger is a snippet — add
     `aria-haspopup`/`aria-expanded` to it yourself (Svelte cannot inject
     them into arbitrary children). Closes on outside click and Escape;
     items close it automatically. `bind:open` wires the state two-way. -->
<div
  {...rest}
  bind:this={rootEl}
  class={classNames("dropdown", open && "is-open", cls)}
  onclick={onRootClick}
>
  {@render trigger?.()}
  <div class={classNames("dropdown__panel", small && "dropdown__panel--sm")}>
    {@render children?.()}
  </div>
</div>