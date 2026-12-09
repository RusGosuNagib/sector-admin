import { forwardRef } from "react";
import type { CSSProperties } from "react";
import { classNames, clamp } from "@sector-ui/core";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Bar width in percent (0–100), mapped to the `--v` custom property. */
  width?: number;
  /** Bar height in px (defaults to the stylesheet value). */
  height?: number;
  className?: string;
}

/** Shimmering placeholder bar (`.skeleton`). */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  function Skeleton({ width = 100, height, className, style, ...rest }, ref) {
    const vars = {
      "--v": clamp(width, 0, 100),
      ...(height != null ? { height } : {}),
      ...style,
    } as CSSProperties;

    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={classNames("skeleton", className)}
        style={vars}
        {...rest}
      />
    );
  }
);
