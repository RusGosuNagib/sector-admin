import { defineComponent, h } from "vue";
import { CONTENT_TYPES } from "../types.js";

/**
 * Content panel (`.panel` + `.panel__head` / `.panel__body`), the
 * template's primary content container. `title`, `meta` and `actions`
 * accept slots or plain content; `actions` wins over `meta` in the head.
 */
export const Panel = defineComponent({
  name: "SectorPanel",
  props: {
    /** Heading rendered as `h2.panel__title` (head appears when set). */
    title: { type: CONTENT_TYPES },
    /** Muted mono annotation on the right of the head (`.mono.dim`). */
    meta: { type: CONTENT_TYPES },
    /** Right-side controls (buttons/chips); takes the head's right slot. */
    actions: { type: CONTENT_TYPES },
    /** Skip the `.panel__body` wrapper (render children directly). */
    noBody: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    return () => {
      const title = slots.title?.() ?? props.title;
      const meta = slots.meta?.() ?? props.meta;
      const actions = slots.actions?.() ?? props.actions;
      const hasHead =
        title != null || meta != null || actions != null;

      return h("article", { class: "panel" }, [
        hasHead
          ? h("div", { class: "panel__head" }, [
              title != null ? h("h2", { class: "panel__title" }, title) : null,
              actions != null
                ? actions
                : meta != null
                  ? h("span", { class: "mono dim" }, meta)
                  : null,
            ])
          : null,
        props.noBody
          ? slots.default?.()
          : h("div", { class: "panel__body" }, slots.default?.()),
      ]);
    };
  },
});