<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { InputProps } from "../types.js";

  let { value = $bindable(""), class: cls, ...rest }: InputProps = $props();
</script>

<!-- Template text input: `.input`. Bind `value` for two-way binding. -->
<input {...rest} class={classNames("input", cls)} bind:value />