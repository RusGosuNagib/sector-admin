<script lang="ts">
import { classNames } from "@sector-ui/core";
import type { IconProps } from "../types.js";
import IconGlyph from "./IconGlyph.svelte";

let {
  name,
  size,
  class: cls,
  style: styleAttr,
  ...rest
}: IconProps = $props();

let boxStyle = $derived.by(() => {
  if (size == null) return styleAttr;
  const value = typeof size === "number" ? `${size}px` : size;
  const box = `width: ${value}; height: ${value};`;
  return styleAttr ? `${box} ${styleAttr}` : box;
});
</script>

<!--
  Renders the exact DOM the template produces after icon hydration:
  `<span class="ico"><svg …>geometry</svg></span>`.
-->
<span class={classNames("ico", cls)} style={boxStyle} {...rest}>
  <IconGlyph {name} />
</span>