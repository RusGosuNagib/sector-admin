import { defineComponent, h, type PropType } from "vue";
import { clamp, classNames } from "@sector-ui/core";
import { CONTENT_TYPES } from "../types.js";

export type RingTone = "default" | "ok" | "danger" | "info" | "warn";

const TONE_CLASS: Record<Exclude<RingTone, "default">, string> = {
  ok: "ring--ok",
  danger: "ring--danger",
  info: "ring--info",
  warn: "ring--warn",
};

/**
 * Conic-gradient progress ring (`.ring > .ring__inner`). `valueLabel`
 * and `label` accept slots or plain content; `valueLabel` defaults to
 * "`{value}%`".
 */
export const CircularProgress = defineComponent({
  name: "SectorCircularProgress",
  props: {
    /** Percent complete (0–100), mapped to the `--v` custom property. */
    value: { type: Number, required: true },
    /** Bold center value; defaults to "`{value}%`". */
    valueLabel: { type: CONTENT_TYPES },
    /** Muted caption under the value (`.ring__inner small`). */
    label: { type: CONTENT_TYPES },
    tone: { type: String as PropType<RingTone>, default: "default" },
    /** Large preset (`.ring--lg`, 124px). */
    large: { type: Boolean, default: false },
    /** Custom diameter in px (sets `--size`), wins over `large`. */
    size: { type: Number },
  },
  setup(props, { slots }) {
    return () => {
      const v = clamp(props.value, 0, 100);
      const valueLabel = slots.valueLabel?.() ?? props.valueLabel ?? `${v}%`;
      const label = slots.label?.() ?? props.label;

      return h(
        "div",
        {
          role: "progressbar",
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          "aria-valuenow": v,
          class: classNames(
            "ring",
            props.tone !== "default" && TONE_CLASS[props.tone],
            props.large && "ring--lg"
          ),
          style: {
            "--v": v,
            ...(props.size != null ? { "--size": props.size } : {}),
          },
        },
        [
          h("div", { class: "ring__inner" }, [
            h("strong", {}, valueLabel),
            label != null ? h("small", {}, label) : null,
          ]),
        ]
      );
    };
  },
});