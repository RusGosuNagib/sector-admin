import { forwardRef } from "react";
import type { ReactNode } from "react";
import type { IconName } from "@sector-ui/icons";
import { classNames } from "@sector-ui/core";
import { Icon } from "./Icon.js";

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: IconName;
  /** Bold line (`<strong>`). */
  title?: ReactNode;
  /** Description (`<p>`). */
  description?: ReactNode;
  /** Dashed border variant (`.empty-state.dashed-box`). */
  dashed?: boolean;
  className?: string;
  /** Optional action below the text (buttons, links…). */
  children?: ReactNode;
}

/** Empty-state placeholder (`.empty-state`), as used by tables/files. */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  function EmptyState(
    { icon, title, description, dashed = false, className, children, ...rest },
    ref
  ) {
    return (
      <div
        ref={ref}
        className={classNames("empty-state", dashed && "dashed-box", className)}
        {...rest}
      >
        {icon && <Icon name={icon} />}
        {title != null && <strong>{title}</strong>}
        {description != null && <p>{description}</p>}
        {children}
      </div>
    );
  }
);
