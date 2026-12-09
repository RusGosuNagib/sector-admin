<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { ChipProps, ChipVariant } from "../types.js";

  let {
    variant = "default",
    class: cls,
    children,
    ...rest
  }: ChipProps = $props();

  const VARIANT_CLASS: Record<
    Exclude<ChipVariant, "default">,
    string
  > = {
    accent: "chip--accent",
    ok: "chip--ok",
    warn: "chip--warn",
    danger: "chip--danger",
    info: "chip--info",
    muted: "chip--muted",
  };
</script>

<!-- Status chip / pill (`.chip`). -->
<span
  class={classNames(
    "chip",
    variant !== "default" && VARIANT_CLASS[variant],
    cls
  )}
  {...rest}
>
  {@render children?.()}
</span>