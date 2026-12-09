import { forwardRef } from "react";
import type { ReactNode } from "react";
import type { IconName } from "@sector-ui/icons";
import { classNames } from "@sector-ui/core";
import { Icon } from "./Icon.js";

export type AlertTone = "default" | "ok" | "warn" | "danger" | "info";

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  tone?: AlertTone;
  /** Bold lead-in rendered as `<strong>`. */
  title?: ReactNode;
  /** Override the tone's default icon. */
  icon?: IconName;
  /** Show the trailing dismiss button (`.alert__close`). */
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}

const TONE_CLASS: Record<Exclude<AlertTone, "default">, string> = {
  ok: "alert--ok",
  warn: "alert--warn",
  danger: "alert--danger",
  info: "alert--info",
};

const TONE_ICON: Record<AlertTone, IconName> = {
  default: "info",
  ok: "check",
  warn: "alert-triangle",
  danger: "alert-circle",
  info: "info",
};

/** Inline alert banner (`.alert`). */
export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    tone = "default",
    title,
    icon,
    dismissible = false,
    onDismiss,
    className,
    children,
    ...rest
  },
  ref
) {
  return (
    <div
      ref={ref}
      className={classNames("alert", tone !== "default" && TONE_CLASS[tone], className)}
      {...rest}
    >
      <Icon name={icon ?? TONE_ICON[tone]} />
      <div>
        {title != null && <strong>{title}</strong>}
        {children}
      </div>
      {dismissible && (
        <button
          type="button"
          className="alert__close"
          aria-label="Dismiss"
          onClick={onDismiss}
        >
          <Icon name="close" />
        </button>
      )}
    </div>
  );
});
