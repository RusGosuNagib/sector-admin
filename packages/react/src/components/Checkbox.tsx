import { forwardRef, useId, useState } from "react";
import { classNames, resolveControlled } from "@sector-ui/core";

export interface CheckboxProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "className" | "type" | "checked"
  > {
  /** Controlled checked state. */
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean, event: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}

/**
 * Checkbox (`.check`): label wraps a hidden native input plus the
 * styled `.check__box` span, exactly like the template.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    {
      checked,
      defaultChecked = false,
      onCheckedChange,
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
      <label className={classNames("check", className)} htmlFor={inputId}>
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          checked={value}
          onChange={(event) => {
            const next = event.target.checked;
            if (!controlled) setInternal(next);
            onCheckedChange?.(next, event);
            onChange?.(event);
          }}
          {...rest}
        />
        <span className="check__box" />
        {children}
      </label>
    );
  }
);
