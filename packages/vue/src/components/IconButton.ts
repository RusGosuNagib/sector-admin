import { defineComponent, h, type PropType } from "vue";
import type { IconName } from "@sector-ui/icons";
import { classNames } from "@sector-ui/core";
import { Icon } from "./Icon.js";

/** Icon-only control (`.icon-btn`), as used in panel heads and topbars. */
export const IconButton = defineComponent({
  name: "SectorIconButton",
  props: {
    icon: { type: String as PropType<IconName>, required: true },
    /** Accessible name (rendered as `aria-label`). */
    label: { type: String, required: true },
    small: { type: Boolean, default: false },
  },
  setup(props) {
    return () =>
      h(
        "button",
        {
          type: "button",
          "aria-label": props.label,
          class: classNames("icon-btn", props.small && "icon-btn--sm"),
        },
        [h(Icon, { name: props.icon })]
      );
  },
});
