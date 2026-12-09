import { defineComponent, h } from "vue";
import { clamp } from "@sector-ui/core";

/** Striped horizontal meter (`.meter > .meter__fill`). */
export const Progress = defineComponent({
  name: "SectorProgress",
  props: {
    /** Percent complete (0–100), mapped to the `--v` custom property. */
    value: { type: Number, required: true },
  },
  setup(props) {
    return () => {
      const v = clamp(props.value, 0, 100);
      return h(
        "div",
        {
          role: "progressbar",
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          "aria-valuenow": v,
          class: "meter",
        },
        [h("i", { class: "meter__fill", style: { "--v": v } })]
      );
    };
  },
});