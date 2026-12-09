import { forwardRef } from "react";
import type { IconName } from "@sector-ui/icons";
import { classNames } from "@sector-ui/core";
import { Icon } from "./Icon.js";

export type ButtonVariant = "default" | "primary" | "ghost" | "danger" | "ok";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Full-width button (`.btn--block`). */
  block?: boolean;
  /** Shows the CSS spinner (::after) and disables the button. */
  loading?: boolean;
  /** Leading icon (`.ico` before the label). */
  icon?: IconName;
  /** Trailing icon (`.ico` after the label). */
  iconRight?: IconName;
  className?: string;
}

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
 * Template button: `.btn` + variant/size/block modifiers.
 * `loading` maps 1:1 to `.btn--loading` (which also gets `disabled`).
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "default",
      size = "md",
      block = false,
      loading = false,
      icon,
      iconRight,
      className,
      children,
      disabled,
      type = "button",
      ...rest
    },
    ref
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={classNames(
          "btn",
          variant !== "default" && VARIANT_CLASS[variant],
          size !== "md" && SIZE_CLASS[size],
          block && "btn--block",
          loading && "btn--loading",
          className
        )}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...rest}
      >
        {icon && <Icon name={icon} />}
        {children}
        {iconRight && <Icon name={iconRight} />}
      </button>
    );
  }
);
