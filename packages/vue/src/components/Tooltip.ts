import { cloneVNode, defineComponent } from "vue";

/**
 * CSS-only tooltip: clones the first child vnode and adds `data-tip`,
 * which the stylesheet renders through `[data-tip]::after`
 * (hover/focus-visible). Mirrors the React adapter; unlike React, a
 * component child receives `data-tip` via attr fallthrough to its root
 * element.
 */
export const Tooltip = defineComponent({
  name: "SectorTooltip",
  props: {
    /** Tooltip text (rendered via the template's `data-tip` CSS). */
    tip: { type: String, required: true },
  },
  setup(props, { slots }) {
    return () => {
      const children = slots.default?.();
      if (!children || children.length === 0) return null;
      const [first, ...rest] = children;
      const cloned = cloneVNode(first, { "data-tip": props.tip });
      return rest.length > 0 ? [cloned, ...rest] : cloned;
    };
  },
});