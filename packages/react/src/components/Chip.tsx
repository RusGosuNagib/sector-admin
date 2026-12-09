import { forwardRef } from "react";
import { classNames } from "@sector-ui/core";

export type ChipVariant =
  | "default"
  | "accent"
  | "ok"
  | "warn"
  | "danger"
  | "info"
  | "muted";

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: ChipVariant;
  className?: string;
}

const VARIANT_CLASS: Record<Exclude<ChipVariant, "default">, string> = {
  accent: "chip--accent",
  ok: "chip--ok",
  warn: "chip--warn",
  danger: "chip--danger",
  info: "chip--info",
  muted: "chip--muted",
};

/** Status chip / pill (`.chip`). */
export const Chip = forwardRef<HTMLSpanElement, ChipProps>(function Chip(
  { variant = "default", className, children, ...rest },
  ref
) {
  return (
    <span
      ref={ref}
      className={classNames("chip", variant !== "default" && VARIANT_CLASS[variant], className)}
      {...rest}
    >
      {children}
    </span>
  );
});
