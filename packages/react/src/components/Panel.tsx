import { forwardRef } from "react";
import type { ReactNode } from "react";
import { classNames } from "@sector-ui/core";

export interface PanelProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Heading rendered as `h2.panel__title` (head appears when set). */
  title?: ReactNode;
  /** Muted mono annotation on the right of the head (`.mono.dim`). */
  meta?: ReactNode;
  /** Right-side controls (buttons/chips); takes the head's right slot. */
  actions?: ReactNode;
  /** Skip the `.panel__body` wrapper (render children directly). */
  noBody?: boolean;
  className?: string;
}

/**
 * Content panel (`.panel` + `.panel__head` / `.panel__body`),
 * the template's primary content container.
 */
export const Panel = forwardRef<HTMLElement, PanelProps>(function Panel(
  { title, meta, actions, noBody = false, className, children, ...rest },
  ref
) {
  const hasHead = title != null || meta != null || actions != null;

  return (
    <article ref={ref} className={classNames("panel", className)} {...rest}>
      {hasHead && (
        <div className="panel__head">
          {title != null && <h2 className="panel__title">{title}</h2>}
          {actions != null ? actions : meta != null && (
            <span className="mono dim">{meta}</span>
          )}
        </div>
      )}
      {noBody ? children : <div className="panel__body">{children}</div>}
    </article>
  );
});
