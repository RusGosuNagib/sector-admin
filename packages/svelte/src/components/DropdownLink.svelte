<script lang="ts">
  import { getContext } from "svelte";
  import { classNames } from "@sector-ui/core";
  import { DROPDOWN_KEY, type DropdownContextValue } from "../contexts.js";
  import type { DropdownLinkProps } from "../types.js";
  import Icon from "./Icon.svelte";

  let {
    icon,
    danger = false,
    class: cls,
    onclick,
    children,
    ...rest
  }: DropdownLinkProps = $props();

  const ctx = getContext<DropdownContextValue | null>(DROPDOWN_KEY);
</script>

<!-- Dropdown navigation link (`.dropdown__item` on an `<a>`); closes the
     menu on click. -->
<a
  {...rest}
  class={classNames(
    "dropdown__item",
    danger && "dropdown__item--danger",
    cls
  )}
  onclick={(event) => {
    onclick?.(event);
    ctx?.close();
  }}
>
  {#if icon != null}
    <Icon name={icon} />
  {/if}
  {@render children?.()}
</a>