<script lang="ts">
  import { classNames, createId } from "@sector-ui/core";
  import type { CheckboxProps } from "../types.js";

  let {
    checked = $bindable(false),
    id,
    class: cls,
    children,
    ...rest
  }: CheckboxProps = $props();

  const autoId = createId("sector-check");
  const inputId = $derived(id ?? autoId);
</script>

<!-- Template checkbox: `.check` — label wraps a hidden native input plus the
     styled `.check__box` span. Bind `checked` for two-way binding. -->
<label class={classNames("check", cls)} for={inputId}>
  <input {...rest} id={inputId} type="checkbox" bind:checked />
  <span class="check__box"></span>
  {@render children?.()}
</label>