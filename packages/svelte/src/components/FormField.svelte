<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { FormFieldProps } from "../types.js";
  import Content from "./Content.svelte";

  let {
    label,
    htmlFor,
    required = false,
    hint,
    error,
    invalid = false,
    class: cls,
    children,
    ...rest
  }: FormFieldProps = $props();
</script>

<!-- Form field wrapper (`.field`) with label, hint and error. `label` renders
     as `<label class="field__label">` when `htmlFor` is given, otherwise as
     `<p class="field__label">` (the template's pattern for non-input groups). -->
<div class={classNames("field", invalid && "is-invalid", cls)} {...rest}>
  {#if label != null}
    {#if htmlFor}
      <label class="field__label" for={htmlFor}><Content value={label} /> {#if required}<span class="req">*</span>{/if}</label>
    {:else}
      <p class="field__label"><Content value={label} /> {#if required}<span class="req">*</span>{/if}</p>
    {/if}
  {/if}
  {@render children?.()}
  {#if hint != null}
    <span class="field__hint"><Content value={hint} /></span>
  {/if}
  {#if error != null}
    <span class="field__error"><Content value={error} /></span>
  {/if}
</div>