import { forwardRef, useId, useState } from "react";
import type { ReactNode } from "react";
import { classNames, resolveControlled } from "@sector-ui/core";

export interface RadioCardProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "className" | "type" | "checked" | "title"
  > {
  /** Radio group name (required for mutual exclusion). */
  name: string;
  value: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean, event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Bold line (`<strong>`). */
  title: ReactNode;
  /** Muted line (`<small>`). */
  description?: ReactNode;
  className?: string;
}

/**
 * Selectable card radio (`.radio-card`), as used for clearance tiers.
 * Wrap several in a `.radio-cards` container.
 */
export const RadioCard = forwardRef<HTMLInputElement, RadioCardProps>(
  function RadioCard(
    {
      name,
      value,
      checked,
      defaultChecked = false,
      onCheckedChange,
      title,
      description,
      className,
      onChange,
      id,
      ...rest
    },
    ref
  ) {
    const autoId = useId();
    const inputId = id ?? autoId;
    const [internal, setInternal] = useState(defaultChecked);
    const { controlled, value: checkedValue } = resolveControlled(checked, internal);

    return (
      <label className={classNames("radio-card", className)} htmlFor={inputId}>
        <input
          ref={ref}
          id={inputId}
          type="radio"
          name={name}
          value={value}
          checked={checkedValue}
          onChange={(event) => {
            const next = event.target.checked;
            if (!controlled) setInternal(next);
            onCheckedChange?.(next, event);
            onChange?.(event);
          }}
          {...rest}
        />
        <strong>{title}</strong>
        {description != null && <small>{description}</small>}
      </label>
    );
  }
);
