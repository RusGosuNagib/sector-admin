import { defineComponent, h, type PropType } from "vue";
import { ICON_SVG_ATTRS, iconSvg, type IconName } from "@sector-ui/icons";
import { parseSvg } from "../svg.js";

/**
 * SVG presentation attributes must be kebab-case here (Vue does not
 * camelCase→kebab-case convert the way React does). Values stay sourced
 * from @sector-ui/icons; `viewBox` keeps its camelCase spelling.
 */
function glyphAttrs(): Record<string, string> {
  return {
    viewBox: ICON_SVG_ATTRS.viewBox,
    fill: ICON_SVG_ATTRS.fill,
    stroke: ICON_SVG_ATTRS.stroke,
    "stroke-width": ICON_SVG_ATTRS.strokeWidth,
    "stroke-linecap": ICON_SVG_ATTRS.strokeLinecap,
    "stroke-linejoin": ICON_SVG_ATTRS.strokeLinejoin,
    "aria-hidden": "true",
  };
}

function glyphChildren(name: IconName) {
  return parseSvg(iconSvg(name)).map((spec) => h(spec.tag, { ...spec.attrs }));
}

function boxSize(size: number | string | undefined) {
  if (size == null) return undefined;
  const value = typeof size === "number" ? `${size}px` : size;
  return { width: value, height: value };
}

/**
 * Raw `<svg>` glyph without the `.ico` wrapper — matches the template's
 * rendered DOM where the icon sits on a non-`.ico` element
 * (e.g. `.stat__icon`).
 */
export const IconGlyph = defineComponent({
  name: "SectorIconGlyph",
  props: {
    name: { type: String as PropType<IconName>, required: true },
  },
  setup(props) {
    return () => h("svg", glyphAttrs(), glyphChildren(props.name));
  },
});

/**
 * Renders the exact DOM the template produces after icon hydration:
 * `<span class="ico"><svg …>geometry</svg></span>`.
 */
export const Icon = defineComponent({
  name: "SectorIcon",
  props: {
    name: { type: String as PropType<IconName>, required: true },
    /** Override the default 16px box (number = px, or any CSS length). */
    size: { type: [Number, String] as PropType<number | string> },
  },
  setup(props) {
    return () =>
      h(
        "span",
        { class: "ico", style: boxSize(props.size) },
        [h("svg", glyphAttrs(), glyphChildren(props.name))]
      );
  },
});
