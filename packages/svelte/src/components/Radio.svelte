<script lang="ts">
  import { classNames, createId } from "@sector-ui/core";
  import type { RadioProps } from "../types.js";

  let {
    checked = $bindable(false),
    id,
    onchange,
    class: cls,
    children,
    ...rest
  }: RadioProps = $props();

  const autoId = createId("sector-radio");
  const inputId = $derived(id ?? autoId);

  // `bind:checked` is illegal on `<input type="radio">` (Svelte wants
  // `bind:group`), so the checked state is wired manually: the attribute
  // reflects the bindable prop and change writes back to it.
  function handleChange(event: Event & { currentTarget: EventTarget & HTMLInputElement }) {
    checked = event.currentTarget.checked;
    onchange?.(event);
  }
</script>

<!-- Template radio option: `.radio` — hidden native input + `.radio__box`.
     Group options by sharing `name`. Bind `checked` for two-way binding. -->
<label class={classNames("radio", cls)} for={inputId}>
  <input
    {...rest}
    id={inputId}
    type="radio"
    checked={checked}
    onchange={handleChange}
  />
  <span class="radio__box"></span>
  {@render children?.()}
</label>