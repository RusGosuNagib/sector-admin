<script lang="ts">
  import { classNames, createId } from "@sector-ui/core";
  import type { RadioCardProps } from "../types.js";
  import Content from "./Content.svelte";

  let {
    name,
    value,
    checked = $bindable(false),
    id,
    onchange,
    title,
    description,
    class: cls,
    ...rest
  }: RadioCardProps = $props();

  const autoId = createId("sector-card");
  const inputId = $derived(id ?? autoId);

  // `bind:checked` is illegal on `<input type="radio">` (Svelte wants
  // `bind:group`), so the checked state is wired manually.
  function handleChange(event: Event & { currentTarget: EventTarget & HTMLInputElement }) {
    checked = event.currentTarget.checked;
    onchange?.(event);
  }
</script>

<!-- Selectable card radio (`.radio-card`), as used for clearance tiers.
     Wrap several in a `.radio-cards` container. Bind `checked` for two-way
     binding. -->
<label class={classNames("radio-card", cls)} for={inputId}>
  <input
    {...rest}
    id={inputId}
    type="radio"
    {name}
    {value}
    checked={checked}
    onchange={handleChange}
  />
  <strong><Content value={title} /></strong>
  {#if description != null}
    <small><Content value={description} /></small>
  {/if}
</label>