import { forwardRef, useState } from "react";
import { classNames, resolveControlled } from "@sector-ui/core";

export interface SwitchProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "className" | "type" | "checked"
  > {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean, event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Accessible name (the template's switch has no visible text). */
  label?: string;
  className?: string;
}

/**
 * Toggle switch (`.switch > input + .switch__track`).
 * Use `SwitchRow` for labeled settings rows.
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  {
    checked,
    defaultChecked = false,
    onCheckedChange,
    label,
    className,
    onChange,
    ...rest
  },
  ref
) {
  const [internal, setInternal] = useState(defaultChecked);
  const { controlled, value } = resolveControlled(checked, internal);

  return (
    <span className={classNames("switch", className)}>
      <input
        ref={ref}
        type="checkbox"
        role="switch"
        aria-checked={value}
        aria-label={label}
        checked={value}
        onChange={(event) => {
          const next = event.target.checked;
          if (!controlled) setInternal(next);
          onCheckedChange?.(next, event);
          onChange?.(event);
        }}
        {...rest}
      />
      <span className="switch__track" />
    </span>
  );
});
