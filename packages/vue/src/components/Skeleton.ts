import { defineComponent, h } from "vue";
import { clamp } from "@sector-ui/core";

/**
 * Shimmering placeholder bar (`.skeleton`). `width` (0–100) maps to the
 * `--v` custom property; `height` in px (Vue does not auto-append units,
 * so we add `px` explicitly to match the React reference).
 */
export const Skeleton = defineComponent({
  name: "SectorSkeleton",
  props: {
    /** Bar width in percent (0–100), mapped to the `--v` custom property. */
    width: { type: Number, default: 100 },
    /** Bar height in px (defaults to the stylesheet value). */
    height: { type: Number },
  },
  setup(props) {
    return () =>
      h("div", {
        "aria-hidden": "true",
        class: "skeleton",
        style: {
          "--v": clamp(props.width, 0, 100),
          ...(props.height != null ? { height: `${props.height}px` } : {}),
        },
      });
  },
});