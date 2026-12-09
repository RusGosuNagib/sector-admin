import { forwardRef } from "react";
import type { IconName } from "@sector-ui/icons";
import { classNames } from "@sector-ui/core";
import { Icon } from "./Icon.js";

export interface IconButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  icon: IconName;
  /** Accessible name (rendered as `aria-label`). */
  label: string;
  small?: boolean;
  className?: string;
}

/** Icon-only control (`.icon-btn`), as used in panel heads and topbars. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton({ icon, label, small = false, className, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        aria-label={label}
        className={classNames("icon-btn", small && "icon-btn--sm", className)}
        {...rest}
      >
        <Icon name={icon} />
      </button>
    );
  }
);
