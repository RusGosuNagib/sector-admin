import { forwardRef } from "react";
import { classNames } from "@sector-ui/core";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "className"> {
  className?: string;
}

/** Text input (`.input`). */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, ...rest },
  ref
) {
  return <input ref={ref} className={classNames("input", className)} {...rest} />;
});
