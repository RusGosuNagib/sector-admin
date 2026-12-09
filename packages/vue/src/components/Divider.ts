import { defineComponent, h } from "vue";

/** Horizontal rule (`.rule`), the template's section divider. */
export const Divider = defineComponent({
  name: "SectorDivider",
  setup() {
    return () => h("div", { class: "rule" });
  },
});