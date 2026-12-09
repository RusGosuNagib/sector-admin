import { forwardRef, useId, useState } from "react";
import type { ReactNode } from "react";
import { classNames, resolveControlled } from "@sector-ui/core";

export interface SwitchRowProps
  extends Omit<
    React.LabelHTMLAttributes<HTMLLabelElement>,
    "className" | "title" | "onChange"
  > {
  /** Bold line (`<strong>`). */
  title: ReactNode;
  /** Muted description (`<small>`). */
  description?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean, event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Change event from the underlying checkbox input. */
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Settings row: label text on the left, toggle on the right
 * (`.switch-row`), exactly like the template's settings page.
 */
export const SwitchRow = forwardRef<HTMLLabelElement, SwitchRowProps>(
  function SwitchRow(
    {
      title,
      description,
      checked,
      defaultChecked = false,
      onCheckedChange,
      disabled = false,
      className,
      children,
      onChange,
      id,
      ...rest
    },
    ref
  ) {
    const autoId = useId();
    const inputId = id ?? autoId;
    const [internal, setInternal] = useState(defaultChecked);
    const { controlled, value } = resolveControlled(checked, internal);

    return (
      <label ref={ref} className={classNames("switch-row", className)} htmlFor={inputId} {...rest}>
        <span className="switch-row__text">
          <strong>{title}</strong>
          {description != null && <small>{description}</small>}
        </span>
        <span className="switch">
          <input
            id={inputId}
            type="checkbox"
            role="switch"
            aria-checked={value}
            disabled={disabled}
            checked={value}
            onChange={(event) => {
              const next = event.target.checked;
              if (!controlled) setInternal(next);
              onCheckedChange?.(next, event);
              onChange?.(event);
            }}
          />
          <span className="switch__track" />
        </span>
        {children}
      </label>
    );
  }
);
