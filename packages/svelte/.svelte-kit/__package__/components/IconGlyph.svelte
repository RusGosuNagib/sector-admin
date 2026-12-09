<script lang="ts">
import { ICON_SVG_ATTRS, iconSvg } from "@sector-ui/icons";
import type { IconGlyphProps } from "../types.js";

let { name, ...rest }: IconGlyphProps = $props();
</script>

<!--
  Raw `<svg>` glyph without the `.ico` wrapper — matches the template's
  rendered DOM where the icon sits on a non-`.ico` element (e.g.
  `.stat__icon`). Geometry comes from @sector-ui/icons (generated from
  the template), so it is trusted markup.
-->
<svg
  viewBox={ICON_SVG_ATTRS.viewBox}
  fill={ICON_SVG_ATTRS.fill}
  stroke={ICON_SVG_ATTRS.stroke}
  stroke-width={ICON_SVG_ATTRS.strokeWidth}
  stroke-linecap={ICON_SVG_ATTRS.strokeLinecap}
  stroke-linejoin={ICON_SVG_ATTRS.strokeLinejoin}
  aria-hidden="true"
  {...rest}
>
  {@html iconSvg(name)}
</svg>