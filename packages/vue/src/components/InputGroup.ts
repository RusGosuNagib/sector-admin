import { defineComponent, h } from "vue";
import { CONTENT_TYPES } from "../types.js";

/**
 * Input fused with a leading addon (`.input-group`). The addon is a
 * slot or prop: text, symbol or icon. The default slot holds the input
 * (and any trailing controls).
 */
export const InputGroup = defineComponent({
  name: "SectorInputGroup",
  props: {
    addon: { type: CONTENT_TYPES },
  },
  setup(props, { slots }) {
    return () =>
      h("div", { class: "input-group" }, [
        (slots.addon?.() ?? props.addon) != null
          ? h(
              "span",
              { class: "input-group__addon" },
              slots.addon?.() ?? props.addon
            )
          : null,
        slots.default?.(),
      ]);
  },
});