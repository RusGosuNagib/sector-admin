import { defineComponent, h, type PropType } from "vue";
import { classNames } from "@sector-ui/core";

export type ChipVariant =
  | "default"
  | "accent"
  | "ok"
  | "warn"
  | "danger"
  | "info"
  | "muted";

const VARIANT_CLASS: Record<Exclude<ChipVariant, "default">, string> = {
  accent: "chip--accent",
  ok: "chip--ok",
  warn: "chip--warn",
  danger: "chip--danger",
  info: "chip--info",
  muted: "chip--muted",
};

/** Status chip / pill (`.chip`). Extra attrs fall through. */
export const Chip = defineComponent({
  name: "SectorChip",
  props: {
    variant: { type: String as PropType<ChipVariant>, default: "default" },
  },
  setup(props, { slots }) {
    return () =>
      h(
        "span",
        {
          class: classNames(
            "chip",
            props.variant !== "default" && VARIANT_CLASS[props.variant]
          ),
        },
        slots.default?.()
      );
  },
});