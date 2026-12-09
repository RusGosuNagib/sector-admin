import { defineComponent, h, type PropType } from "vue";
import type { IconName } from "@sector-ui/icons";
import { classNames } from "@sector-ui/core";
import { CONTENT_TYPES } from "../types.js";
import { Icon } from "./Icon.js";

/**
 * Empty-state placeholder (`.empty-state`), as used by tables/files.
 * `title`/`description` accept slots or plain content; the default slot
 * holds an optional action below the text.
 */
export const EmptyState = defineComponent({
  name: "SectorEmptyState",
  props: {
    icon: { type: String as PropType<IconName> },
    /** Bold line (`<strong>`). */
    title: { type: CONTENT_TYPES },
    /** Description (`<p>`). */
    description: { type: CONTENT_TYPES },
    /** Dashed border variant (`.empty-state.dashed-box`). */
    dashed: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    return () => {
      const title = slots.title?.() ?? props.title;
      const description = slots.description?.() ?? props.description;

      return h(
        "div",
        {
          class: classNames("empty-state", props.dashed && "dashed-box"),
        },
        [
          props.icon ? h(Icon, { name: props.icon }) : null,
          title != null ? h("strong", {}, title) : null,
          description != null ? h("p", {}, description) : null,
          slots.default?.(),
        ]
      );
    };
  },
});