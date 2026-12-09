import type { HTMLAttributes, SVGAttributes } from "svelte/elements";
import type { Snippet } from "svelte";
import type { IconName } from "@sector-ui/icons";

// ---------------------------------------------------------------------------
// Icon
// ---------------------------------------------------------------------------

export interface IconProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "class"> {
  /** Icon key from the Sector icon set (generated from the template). */
  name: IconName;
  /** Override the default 16px box (number = px, or any CSS length). */
  size?: number | string;
  /** Extra classes, merged with the base `.ico` (string only — see core `classNames`). */
  class?: string;
}

export interface IconGlyphProps extends SVGAttributes<SVGSVGElement> {
  /** Icon key from the Sector icon set (generated from the template). */
  name: IconName;
}

// ---------------------------------------------------------------------------
// Button
// ---------------------------------------------------------------------------

export type ButtonVariant = "default" | "primary" | "ghost" | "danger" | "ok";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends Omit<HTMLAttributes<HTMLButtonElement>, "type" | "class" | "disabled"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Full-width button (`.btn--block`). */
  block?: boolean;
  /** Shows the CSS spinner (::after) and disables the button. */
  loading?: boolean;
  /** Leading icon (`.ico` before the label). */
  icon?: IconName;
  /** Trailing icon (`.ico` after the label). */
  iconRight?: IconName;
  type?: "button" | "submit" | "reset";
  /** Native disabled state (also set while `loading`). */
  disabled?: boolean;
  /** Extra classes, merged with the base `.btn` (string only — see core `classNames`). */
  class?: string;
  /** Button content (Svelte snippet — the native slot mechanism). */
  children?: Snippet;
}