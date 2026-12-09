<script lang="ts">
import { classNames } from "@sector-ui/core";
import type { ButtonProps, ButtonSize, ButtonVariant } from "../types.js";
import Icon from "./Icon.svelte";

let {
  variant = "default",
  size = "md",
  block = false,
  loading = false,
  icon,
  iconRight,
  type = "button",
  disabled = false,
  class: cls,
  children,
  ...rest
}: ButtonProps = $props();

const VARIANT_CLASS: Record<Exclude<ButtonVariant, "default">, string> = {
  primary: "btn--primary",
  ghost: "btn--ghost",
  danger: "btn--danger",
  ok: "btn--ok",
};

const SIZE_CLASS: Record<Exclude<ButtonSize, "md">, string> = {
  sm: "btn--sm",
  lg: "btn--lg",
};

let buttonClass = $derived(
  classNames(
    "btn",
    variant !== "default" && VARIANT_CLASS[variant],
    size !== "md" && SIZE_CLASS[size],
    block && "btn--block",
    loading && "btn--loading",
    cls
  )
);
</script>

<!-- Template button: `.btn` + variant/size/block modifiers. -->
<button
  {type}
  class={buttonClass}
  disabled={disabled || loading}
  aria-busy={loading || undefined}
  {...rest}
>
  {#if icon}<Icon name={icon} />{/if}
  {@render children?.()}
  {#if iconRight}<Icon name={iconRight} />{/if}
</button>