import { forwardRef, useId, useState } from "react";
import { classNames, resolveControlled } from "@sector-ui/core";

export interface RadioProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "className" | "type" | "checked"
  > {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean, event: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}

/**
 * Single radio option (`.radio`): hidden native input + `.radio__box`.
 * Group options by sharing `name` (optionally inside `.radio-group`).
 */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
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
    <label className={classNames("radio", className)} htmlFor={inputId}>
      <input
        ref={ref}
        id={inputId}
        type="radio"
        checked={value}
        onChange={(event) => {
          const next = event.target.checked;
          if (!controlled) setInternal(next);
          onCheckedChange?.(next, event);
          onChange?.(event);
        }}
        {...rest}
      />
      <span className="radio__box" />
      {children}
    </label>
  );
});
