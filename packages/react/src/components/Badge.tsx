import { forwardRef } from "react";
import { classNames } from "@sector-ui/core";

export type BadgeVariant = "default" | "danger" | "muted";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_CLASS: Record<Exclude<BadgeVariant, "default">, string> = {
  danger: "badge--danger",
  muted: "badge--muted",
};

/** Small numeric/text badge (`.badge`). */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { variant = "default", className, children, ...rest },
  ref
) {
  return (
    <span
      ref={ref}
      className={classNames("badge", variant !== "default" && VARIANT_CLASS[variant], className)}
      {...rest}
    >
      {children}
    </span>
  );
});
