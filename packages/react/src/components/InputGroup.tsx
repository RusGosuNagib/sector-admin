import { forwardRef } from "react";
import type { ReactNode } from "react";
import { classNames } from "@sector-ui/core";

export interface InputGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Leading addon (`.input-group__addon`): text, symbol or icon. */
  addon?: ReactNode;
  className?: string;
  /** The input (and any trailing controls). */
  children?: ReactNode;
}

/** Input fused with a leading addon (`.input-group`). */
export const InputGroup = forwardRef<HTMLDivElement, InputGroupProps>(
  function InputGroup({ addon, className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={classNames("input-group", className)} {...rest}>
        {addon != null && (
          <span className="input-group__addon">{addon}</span>
        )}
        {children}
      </div>
    );
  }
);
