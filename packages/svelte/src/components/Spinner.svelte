<script lang="ts">
  import { classNames } from "@sector-ui/core";
  import type { SpinnerProps, SpinnerSize } from "../types.js";

  let { size = "md", class: cls, ...rest }: SpinnerProps = $props();

  const SIZE_CLASS: Record<
    Exclude<SpinnerSize, "md">,
    string
  > = {
    sm: "spinner--sm",
    lg: "spinner--lg",
  };
</script>

<!-- CSS-only loading spinner (`.spinner`), extracted from the template. -->
<span
  {...rest}
  role="status"
  aria-label="Loading"
  class={classNames(
    "spinner",
    size !== "md" && SIZE_CLASS[size],
    cls
  )}
></span>