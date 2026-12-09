import { forwardRef } from "react";
import type { ReactNode } from "react";
import type { IconName } from "@sector-ui/icons";
import { classNames } from "@sector-ui/core";
import { IconGlyph } from "./Icon.js";

export interface StatDelta {
  direction?: "up" | "down" | "flat";
  /** Main delta text, e.g. "12.4%". */
  text: ReactNode;
  /** Trailing comparison label, e.g. "VS LAST CYCLE". */
  compare?: ReactNode;
}

export interface StatProps extends React.HTMLAttributes<HTMLElement> {
  label: ReactNode;
  value: ReactNode;
  icon?: IconName;
  delta?: StatDelta | null;
  /** Inverted "solid" treatment (`.stat--solid`). */
  solid?: boolean;
  /** Optional slot inside `.stat__spark` (charts stay consumer-side). */
  spark?: ReactNode;
  className?: string;
}

const DELTA_ICON: Record<"up" | "down", IconName> = {
  up: "arrow-up",
  down: "arrow-down",
};

/** KPI statistic card (`.stat`), as used on the dashboard. */
export const Stat = forwardRef<HTMLElement, StatProps>(function Stat(
  { label, value, icon, delta, solid = false, spark, className, ...rest },
  ref
) {
  const deltaIcon = delta?.direction && delta.direction !== "flat"
    ? DELTA_ICON[delta.direction]
    : undefined;

  return (
    <article
      ref={ref}
      className={classNames("stat", solid && "stat--solid", className)}
      {...rest}
    >
      <div className="stat__top">
        <span className="stat__label">{label}</span>
        {icon && (
          <span className="stat__icon">
            <IconGlyph name={icon} />
          </span>
        )}
      </div>
      <p className="stat__value">{value}</p>
      {delta && (
        <p
          className={classNames(
            "stat__delta",
            delta.direction && delta.direction !== "flat" && delta.direction
          )}
        >
          {deltaIcon && <span className="ico"><IconGlyph name={deltaIcon} /></span>}{" "}
          {delta.text}{" "}
          {delta.compare != null && (
            <span className="stat__cmp">{delta.compare}</span>
          )}
        </p>
      )}
      {spark != null && <div className="stat__spark">{spark}</div>}
    </article>
  );
});
