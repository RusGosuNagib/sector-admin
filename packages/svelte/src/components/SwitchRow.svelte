<script lang="ts">
  import { classNames, createId } from "@sector-ui/core";
  import type { SwitchRowProps } from "../types.js";
  import Content from "./Content.svelte";

  let {
    title,
    description,
    checked = $bindable(false),
    disabled = false,
    id,
    class: cls,
    children,
    ...rest
  }: SwitchRowProps = $props();

  const autoId = createId("sector-row");
  const inputId = $derived(id ?? autoId);
</script>

<!-- Settings row: label text on the left, toggle on the right
     (`.switch-row`), exactly like the template's settings page. Bind
     `checked` for two-way binding. -->
<label class={classNames("switch-row", cls)} for={inputId} {...rest}>
  <span class="switch-row__text">
    <strong><Content value={title} /></strong>
    {#if description != null}
      <small><Content value={description} /></small>
    {/if}
  </span>
  <span class="switch">
    <input
      id={inputId}
      type="checkbox"
      role="switch"
      aria-checked={checked ? "true" : "false"}
      {disabled}
      bind:checked
    />
    <span class="switch__track"></span>
  </span>
  {@render children?.()}
</label>