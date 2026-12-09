import { defineComponent, h, type PropType } from "vue";
import type { IconName } from "@sector-ui/icons";
import { classNames } from "@sector-ui/core";
import { Icon } from "./Icon.js";

export type ButtonVariant = "default" | "primary" | "ghost" | "danger" | "ok";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASS: Record<Exclude<ButtonVariant, "default">, string> = {
  primary: "btn--primary",
  ghost: "btn--ghost",
  danger: "btn--danger",
  ok: "btn--ok",
};

const SIZE_CLASS: Record<Exclude<ButtonSize, "md">, string> = {
  sm: "btn--sm",
  lg: "btn--lg",
};

/**
 * Template button: `.btn` + variant/size/block modifiers. `loading` maps
 * 1:1 to `.btn--loading` (which also gets `disabled`). Click events are
 * native fallthrough — use `@click`.
 */
export const Button = defineComponent({
  name: "SectorButton",
  props: {
    variant: { type: String as PropType<ButtonVariant>, default: "default" },
    size: { type: String as PropType<ButtonSize>, default: "md" },
    /** Full-width button (`.btn--block`). */
    block: { type: Boolean, default: false },
    /** Shows the CSS spinner (::after) and disables the button. */
    loading: { type: Boolean, default: false },
    /** Leading icon (`.ico` before the label). */
    icon: { type: String as PropType<IconName> },
    /** Trailing icon (`.ico` after the label). */
    iconRight: { type: String as PropType<IconName> },
    disabled: { type: Boolean, default: false },
    type: { type: String, default: "button" },
  },
  setup(props, { slots }) {
    return () =>
      h(
        "button",
        {
          type: props.type,
          class: classNames(
            "btn",
            props.variant !== "default" && VARIANT_CLASS[props.variant],
            props.size !== "md" && SIZE_CLASS[props.size],
            props.block && "btn--block",
            props.loading && "btn--loading"
          ),
          disabled: props.disabled || props.loading,
          "aria-busy": props.loading ? "true" : undefined,
        },
        [
          props.icon ? h(Icon, { name: props.icon }) : null,
          slots.default?.(),
          props.iconRight ? h(Icon, { name: props.iconRight }) : null,
        ]
      );
  },
});
