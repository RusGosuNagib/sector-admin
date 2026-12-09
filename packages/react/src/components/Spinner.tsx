import { forwardRef } from "react";
import { classNames } from "@sector-ui/core";

export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize;
  className?: string;
}

const SIZE_CLASS: Record<Exclude<SpinnerSize, "md">, string> = {
  sm: "spinner--sm",
  lg: "spinner--lg",
};

/** CSS-only loading spinner (`.spinner`), extracted from the template. */
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(
  function Spinner({ size = "md", className, ...rest }, ref) {
    return (
      <span
        ref={ref}
        role="status"
        aria-label="Loading"
        className={classNames("spinner", size !== "md" && SIZE_CLASS[size], className)}
        {...rest}
      />
    );
  }
);
