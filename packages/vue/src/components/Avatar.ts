import { defineComponent, h, type PropType } from "vue";
import { classNames } from "@sector-ui/core";

export type AvatarSize = "sm" | "md" | "lg" | "xl";

const SIZE_CLASS: Record<Exclude<AvatarSize, "md">, string> = {
  sm: "avatar--sm",
  lg: "avatar--lg",
  xl: "avatar--xl",
};

function deriveInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

/**
 * Initials avatar (`.avatar`), as used in tables and the user menu.
 * `initials` wins over `name`, which wins over the default slot.
 */
export const Avatar = defineComponent({
  name: "SectorAvatar",
  props: {
    /** Pre-formatted initials, e.g. "KV". Wins over `name` and children. */
    initials: { type: String },
    /** Full name; up to two initials are derived when `initials` is absent. */
    name: { type: String },
    size: { type: String as PropType<AvatarSize>, default: "md" },
    /** Circular crop (`.avatar--round`). */
    round: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    return () => {
      const content =
        props.initials ??
        (props.name ? deriveInitials(props.name) : null) ??
        slots.default?.() ??
        null;

      return h(
        "span",
        {
          class: classNames(
            "avatar",
            props.size !== "md" && SIZE_CLASS[props.size],
            props.round && "avatar--round"
          ),
        },
        content ?? undefined
      );
    };
  },
});