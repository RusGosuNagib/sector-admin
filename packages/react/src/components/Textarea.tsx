import { forwardRef } from "react";
import { classNames } from "@sector-ui/core";

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "className"> {
  className?: string;
}

/** Multi-line text input (`.textarea`). */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ className, ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        className={classNames("textarea", className)}
        {...rest}
      />
    );
  }
);
