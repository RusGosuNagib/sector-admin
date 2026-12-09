import { defineComponent, h, type PropType } from "vue";
import type { IconName } from "@sector-ui/icons";
import { classNames } from "@sector-ui/core";
import { CONTENT_TYPES } from "../types.js";
import { Icon } from "./Icon.js";

export type AlertTone = "default" | "ok" | "warn" | "danger" | "info";

const TONE_CLASS: Record<Exclude<AlertTone, "default">, string> = {
  ok: "alert--ok",
  warn: "alert--warn",
  danger: "alert--danger",
  info: "alert--info",
};

const TONE_ICON: Record<AlertTone, IconName> = {
  default: "info",
  ok: "check",
  warn: "alert-triangle",
  danger: "alert-circle",
  info: "info",
};

/**
 * Inline alert banner (`.alert`). `title` accepts a slot or plain
 * content; `dismissible` shows the trailing close button and emits
 * `dismiss`.
 */
export const Alert = defineComponent({
  name: "SectorAlert",
  props: {
    tone: { type: String as PropType<AlertTone>, default: "default" },
    /** Bold lead-in rendered as `<strong>`. */
    title: { type: CONTENT_TYPES },
    /** Override the tone's default icon. */
    icon: { type: String as PropType<IconName> },
    /** Show the trailing dismiss button (`.alert__close`). */
    dismissible: { type: Boolean, default: false },
  },
  emits: ["dismiss"],
  setup(props, { emit, slots }) {
    return () => {
      const title = slots.title?.() ?? props.title;
      return h(
        "div",
        {
          class: classNames(
            "alert",
            props.tone !== "default" && TONE_CLASS[props.tone]
          ),
        },
        [
          h(Icon, { name: props.icon ?? TONE_ICON[props.tone] }),
          h("div", {}, [
            title != null ? h("strong", {}, title) : null,
            slots.default?.(),
          ]),
          props.dismissible
            ? h(
                "button",
                {
                  type: "button",
                  class: "alert__close",
                  "aria-label": "Dismiss",
                  onClick: () => emit("dismiss"),
                },
                [h(Icon, { name: "close" })]
              )
            : null,
        ]
      );
    };
  },
});