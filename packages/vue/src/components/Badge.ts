import { defineComponent, h, type PropType } from "vue";
import { classNames } from "@sector-ui/core";

export type BadgeVariant = "default" | "danger" | "muted";

const VARIANT_CLASS: Record<Exclude<BadgeVariant, "default">, string> = {
  danger: "badge--danger",
  muted: "badge--muted",
};

/** Small numeric/text badge (`.badge`). Extra attrs fall through. */
export const Badge = defineComponent({
  name: "SectorBadge",
  props: {
    variant: { type: String as PropType<BadgeVariant>, default: "default" },
  },
  setup(props, { slots }) {
    return () =>
      h(
        "span",
        {
          class: classNames(
            "badge",
            props.variant !== "default" && VARIANT_CLASS[props.variant]
          ),
        },
        slots.default?.()
      );
  },
});