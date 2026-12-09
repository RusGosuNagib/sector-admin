import { forwardRef } from "react";
import { classNames } from "@sector-ui/core";

export type AvatarSize = "sm" | "md" | "lg" | "xl";

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Pre-formatted initials, e.g. "KV". Wins over `name` and children. */
  initials?: string;
  /** Full name; up to two initials are derived when `initials` is absent. */
  name?: string;
  size?: AvatarSize;
  /** Circular crop (`.avatar--round`). */
  round?: boolean;
  className?: string;
}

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

/** Initials avatar (`.avatar`), as used in tables and the user menu. */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { initials, name, size = "md", round = false, className, children, ...rest },
  ref
) {
  const content =
    initials ?? (name ? deriveInitials(name) : null) ?? children ?? null;

  return (
    <span
      ref={ref}
      className={classNames(
        "avatar",
        size !== "md" && SIZE_CLASS[size],
        round && "avatar--round",
        className
      )}
      {...rest}
    >
      {content}
    </span>
  );
});
