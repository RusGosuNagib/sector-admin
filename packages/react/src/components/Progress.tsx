import { forwardRef } from "react";
import type { CSSProperties } from "react";
import { clamp, classNames } from "@sector-ui/core";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Percent complete (0–100), mapped to the `--v` custom property. */
  value: number;
  className?: string;
}

/** Striped horizontal meter (`.meter > .meter__fill`). */
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  function Progress({ value, className, style, ...rest }, ref) {
    const v = clamp(value, 0, 100);
    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={v}
        className={classNames("meter", className)}
        style={style}
        {...rest}
      >
        <i className="meter__fill" style={{ "--v": v } as CSSProperties} />
      </div>
    );
  }
);
