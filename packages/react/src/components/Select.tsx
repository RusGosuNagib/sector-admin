import { forwardRef } from "react";
import { classNames } from "@sector-ui/core";

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "className"> {
  className?: string;
}

/**
 * Native select (`.select`) inside its positioning wrapper
 * (`.select-wrap`), matching the template markup.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ className, children, ...rest }, ref) {
    return (
      <div className="select-wrap">
        <select ref={ref} className={classNames("select", className)} {...rest}>
          {children}
        </select>
      </div>
    );
  }
);
