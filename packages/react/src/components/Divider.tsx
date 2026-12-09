import { forwardRef } from "react";
import { classNames } from "@sector-ui/core";

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

/** Horizontal rule (`.rule`), the template's section divider. */
export const Divider = forwardRef<HTMLDivElement, DividerProps>(
  function Divider({ className, ...rest }, ref) {
    return <div ref={ref} className={classNames("rule", className)} {...rest} />;
  }
);
