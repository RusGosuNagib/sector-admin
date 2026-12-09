<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { SwitchProps } from "../types.js";

  let {
    checked = $bindable(false),
    label,
    class: cls,
    ...rest
  }: SwitchProps = $props();
</script>

<!-- Toggle switch (`.switch > input + .switch__track`). Use `SwitchRow` for
     labeled settings rows. Bind `checked` for two-way binding. -->
<span class={classNames("switch", cls)}>
  <input
    {...rest}
    type="checkbox"
    role="switch"
    aria-checked={checked ? "true" : "false"}
    aria-label={label}
    bind:checked
  />
  <span class="switch__track"></span>
</span>