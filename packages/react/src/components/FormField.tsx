import { forwardRef } from "react";
import type { ReactNode } from "react";
import { classNames } from "@sector-ui/core";

export interface FormFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Field label. Rendered as `<label class="field__label">` when
   * `htmlFor` is given, otherwise as `<p class="field__label">`
   * (the template's pattern for non-input groups). */
  label?: ReactNode;
  htmlFor?: string;
  /** Append the required marker (`<span class="req">*</span>`). */
  required?: boolean;
  /** Hint line (`.field__hint`). */
  hint?: ReactNode;
  /** Error line (`.field__error`); shown when `invalid` is set. */
  error?: ReactNode;
  /** Adds `.field.is-invalid` (danger label + visible error). */
  invalid?: boolean;
  className?: string;
  /** The control (Input/Select/Textarea/custom). */
  children?: ReactNode;
}

/** Form field wrapper (`.field`) with label, hint and error slots. */
export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(
  function FormField(
    {
      label,
      htmlFor,
      required = false,
      hint,
      error,
      invalid = false,
      className,
      children,
      ...rest
    },
    ref
  ) {
    const labelNode =
      label == null ? null : htmlFor ? (
        <label className="field__label" htmlFor={htmlFor}>
          {label} {required && <span className="req">*</span>}
        </label>
      ) : (
        <p className="field__label">
          {label} {required && <span className="req">*</span>}
        </p>
      );

    return (
      <div
        ref={ref}
        className={classNames("field", invalid && "is-invalid", className)}
        {...rest}
      >
        {labelNode}
        {children}
        {hint != null && <span className="field__hint">{hint}</span>}
        {error != null && <span className="field__error">{error}</span>}
      </div>
    );
  }
);
