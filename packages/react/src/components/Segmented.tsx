import { forwardRef, useState } from "react";
import type { ItemDescriptor } from "@sector-ui/core";
import { callHandler, classNames, resolveControlled } from "@sector-ui/core";

export interface SegmentedProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Segment definitions (order = visual order). */
  items: ItemDescriptor[];
  /** Controlled active value. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Full-width preset (`.segmented--full`). */
  full?: boolean;
  /** Accessible name for the group (`.segmented` has role="group"). */
  ariaLabel?: string;
  className?: string;
}

/**
 * Segmented control (`.segmented > button.is-active`),
 * as used for chart ranges and filters.
 */
export const Segmented = forwardRef<HTMLDivElement, SegmentedProps>(
  function Segmented(
    {
      items,
      value,
      defaultValue,
      onValueChange,
      full = false,
      ariaLabel,
      className,
      ...rest
    },
    ref
  ) {
    const firstEnabled = items.find((item) => !item.disabled)?.value ?? items[0]?.value ?? "";
    const [internal, setInternal] = useState(defaultValue ?? firstEnabled);
    const { controlled, value: active } = resolveControlled(value, internal);

    function select(next: string) {
      if (!controlled) setInternal(next);
      callHandler(onValueChange, next);
    }

    return (
      <div
        ref={ref}
        role="group"
        aria-label={ariaLabel}
        className={classNames("segmented", full && "segmented--full", className)}
        {...rest}
      >
        {items.map((item) => {
          const isActive = item.value === active;
          return (
            <button
              key={item.value}
              type="button"
              className={classNames(isActive && "is-active")}
              aria-pressed={isActive}
              disabled={item.disabled}
              onClick={() => select(item.value)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    );
  }
);
