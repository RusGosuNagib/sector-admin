<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { BadgeProps, BadgeVariant } from "../types.js";

  let {
    variant = "default",
    class: cls,
    children,
    ...rest
  }: BadgeProps = $props();

  const VARIANT_CLASS: Record<
    Exclude<BadgeVariant, "default">,
    string
  > = {
    danger: "badge--danger",
    muted: "badge--muted",
  };
</script>

<!-- Small numeric/text badge (`.badge`). -->
<span
  class={classNames(
    "badge",
    variant !== "default" && VARIANT_CLASS[variant],
    cls
  )}
  {...rest}
>
  {@render children?.()}
</span>