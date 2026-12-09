import { defineComponent, h, type PropType } from "vue";
import { classNames } from "@sector-ui/core";

export type TextElement = "p" | "span" | "div" | "small" | "strong" | "label";

export type TextTone =
  | "default"
  | "muted"
  | "dim"
  | "accent"
  | "ok"
  | "info"
  | "warn"
  | "danger";

export type TextSize = 8 | 9 | 10 | 11 | 12 | 13 | 14;

const TONE_CLASS: Record<Exclude<TextTone, "default">, string> = {
  muted: "muted",
  dim: "dim",
  accent: "accent",
  ok: "ok",
  info: "info",
  warn: "warn",
  danger: "danger",
};

/**
 * Typography primitive built from the template's utility classes
 * (`.muted`, `.fs-12`, `.mono`, `.eyebrow`, …) — no new styles. `as`
 * selects the rendered element (default `p`).
 */
export const Text = defineComponent({
  name: "SectorText",
  props: {
    /** Rendered element (default `p`). */
    as: { type: String as PropType<TextElement>, default: "p" },
    tone: { type: String as PropType<TextTone>, default: "default" },
    /** Font size via the template's `.fs-*` utilities (px). */
    size: { type: Number as PropType<TextSize> },
    mono: { type: Boolean, default: false },
    eyebrow: { type: Boolean, default: false },
    strong: { type: Boolean, default: false },
    nowrap: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    return () =>
      h(
        props.as,
        {
          class: classNames(
            props.eyebrow ? "eyebrow" : undefined,
            props.tone !== "default" && TONE_CLASS[props.tone],
            props.size != null && `fs-${props.size}`,
            props.mono && "mono",
            props.strong && "strong",
            props.nowrap && "nowrap"
          ),
        },
        slots.default?.()
      );
  },
});