import { defineComponent, h, type PropType } from "vue";
import { classNames } from "@sector-ui/core";

export type SpinnerSize = "sm" | "md" | "lg";

const SIZE_CLASS: Record<Exclude<SpinnerSize, "md">, string> = {
  sm: "spinner--sm",
  lg: "spinner--lg",
};

/** CSS-only loading spinner (`.spinner`). Extra attrs fall through. */
export const Spinner = defineComponent({
  name: "SectorSpinner",
  props: {
    size: { type: String as PropType<SpinnerSize>, default: "md" },
  },
  setup(props) {
    return () =>
      h("span", {
        role: "status",
        "aria-label": "Loading",
        class: classNames(
          "spinner",
          props.size !== "md" && SIZE_CLASS[props.size]
        ),
      });
  },
});