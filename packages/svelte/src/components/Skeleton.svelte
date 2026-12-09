<script lang="ts">
  import { clamp, classNames } from "@sector-ui/core";
  import type { SkeletonProps } from "../types.js";

  let {
    width = 100,
    height,
    class: cls,
    style: styleAttr,
    ...rest
  }: SkeletonProps = $props();

  // `--v` drives the shimmer width; an explicit height overrides the
  // stylesheet default. User style is appended last so it wins ties.
  const barStyle = $derived.by(() => {
    const parts = [`--v: ${clamp(width, 0, 100)}`];
    if (height != null) parts.push(`height: ${height}px`);
    if (styleAttr) parts.push(styleAttr);
    return parts.join("; ");
  });
</script>

<!-- Shimmering placeholder bar (`.skeleton`). -->
<div
  {...rest}
  aria-hidden="true"
  class={classNames("skeleton", cls)}
  style={barStyle}
></div>