import { forwardRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import { clamp, classNames } from "@sector-ui/core";

export type RingTone = "default" | "ok" | "danger" | "info" | "warn";

export interface CircularProgressProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Percent complete (0–100), mapped to the `--v` custom property. */
  value: number;
  /** Bold center value; defaults to "`{value}%`". */
  valueLabel?: ReactNode;
  /** Muted caption under the value (`.ring__inner small`). */
  label?: ReactNode;
  tone?: RingTone;
  /** Large preset (`.ring--lg`, 124px). */
  large?: boolean;
  /** Custom diameter in px (sets `--size`), wins over `large`. */
  size?: number;
  className?: string;
}

const TONE_CLASS: Record<Exclude<RingTone, "default">, string> = {
  ok: "ring--ok",
  danger: "ring--danger",
  info: "ring--info",
  warn: "ring--warn",
};

/** Conic-gradient progress ring (`.ring > .ring__inner`). */
export const CircularProgress = forwardRef<HTMLDivElement, CircularProgressProps>(
  function CircularProgress(
    { value, valueLabel, label, tone = "default", large = false, size, className, style, ...rest },
    ref
  ) {
    const v = clamp(value, 0, 100);
    const vars = {
      "--v": v,
      ...(size != null ? { "--size": size } : {}),
      ...style,
    } as CSSProperties;

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={v}
        className={classNames(
          "ring",
          tone !== "default" && TONE_CLASS[tone],
          large && "ring--lg",
          className
        )}
        style={vars}
        {...rest}
      >
        <div className="ring__inner">
          <strong>{valueLabel ?? `${v}%`}</strong>
          {label != null && <small>{label}</small>}
        </div>
      </div>
    );
  }
);
