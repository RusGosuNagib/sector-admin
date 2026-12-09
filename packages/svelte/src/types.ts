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

// ---------------------------------------------------------------------------
// Slot-like content
// ---------------------------------------------------------------------------

/**
 * Content accepted by slot-like props (FormField label/hint/error,
 * InputGroup addon, RadioCard/SwitchRow title/description): a plain
 * string or a Svelte snippet (the native content mechanism). There is a
 * single channel, so a snippet simply replaces the string.
 */
export type ContentProp = string | Snippet;

// ---------------------------------------------------------------------------
// Input / Textarea / Select
// ---------------------------------------------------------------------------

export interface InputProps
  extends Omit<HTMLAttributes<HTMLInputElement>, "class" | "children"> {
  /** Current value (bindable — use `bind:value` for two-way binding). */
  value?: string;
  disabled?: boolean;
  name?: string;
  type?: string;
  required?: boolean;
  /** Extra classes, merged with the base `.input` (string only). */
  class?: string;
}

export interface TextareaProps
  extends Omit<HTMLAttributes<HTMLTextAreaElement>, "class" | "children"> {
  /** Current value (bindable — use `bind:value` for two-way binding). */
  value?: string;
  disabled?: boolean;
  name?: string;
  required?: boolean;
  rows?: number;
  cols?: number;
  /** Extra classes, merged with the base `.textarea` (string only). */
  class?: string;
}

export interface SelectProps
  extends Omit<HTMLAttributes<HTMLSelectElement>, "class"> {
  /** Current value (bindable — use `bind:value` for two-way binding). */
  value?: string;
  disabled?: boolean;
  name?: string;
  required?: boolean;
  /** Extra classes, merged with the base `.select` (string only). */
  class?: string;
  /** Option list (Svelte snippet — native children of `<select>`). */
  children?: Snippet;
}

// ---------------------------------------------------------------------------
// Checkbox / Radio / RadioCard
// ---------------------------------------------------------------------------

export interface CheckboxProps
  extends Omit<HTMLAttributes<HTMLInputElement>, "class" | "children"> {
  /** Checked state (bindable — use `bind:checked` for two-way binding). */
  checked?: boolean;
  disabled?: boolean;
  name?: string;
  value?: string;
  required?: boolean;
  /** Extra classes, merged with the base `.check` on the label (string only). */
  class?: string;
  /** Label text (Svelte snippet). */
  children?: Snippet;
}

export interface RadioProps
  extends Omit<HTMLAttributes<HTMLInputElement>, "class" | "children"> {
  /** Checked state (bindable — use `bind:checked` for two-way binding). */
  checked?: boolean;
  disabled?: boolean;
  name?: string;
  value?: string;
  required?: boolean;
  /** Extra classes, merged with the base `.radio` on the label (string only). */
  class?: string;
  /** Label text (Svelte snippet). */
  children?: Snippet;
}

export interface RadioCardProps
  extends Omit<
    HTMLAttributes<HTMLInputElement>,
    "class" | "children" | "title"
  > {
  /** Radio group name (required for mutual exclusion). */
  name: string;
  /** Radio value. */
  value: string;
  /** Checked state (bindable — use `bind:checked` for two-way binding). */
  checked?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** Bold line (`<strong>`): string or snippet. */
  title: ContentProp;
  /** Muted line (`<small>`): string or snippet. */
  description?: ContentProp;
  /** Extra classes, merged with the base `.radio-card` on the label (string only). */
  class?: string;
}

// ---------------------------------------------------------------------------
// Switch / SwitchRow
// ---------------------------------------------------------------------------

export interface SwitchProps
  extends Omit<HTMLAttributes<HTMLInputElement>, "class" | "children"> {
  /** Checked state (bindable — use `bind:checked` for two-way binding). */
  checked?: boolean;
  disabled?: boolean;
  name?: string;
  value?: string;
  /** Accessible name (the template's switch has no visible text). */
  label?: string;
  /** Extra classes, merged with the base `.switch` on the wrapper (string only). */
  class?: string;
}

export interface SwitchRowProps
  extends Omit<
    HTMLAttributes<HTMLLabelElement>,
    "class" | "children" | "title"
  > {
  /** Bold line (`<strong>`): string or snippet. */
  title: ContentProp;
  /** Muted description (`<small>`): string or snippet. */
  description?: ContentProp;
  /** Checked state (bindable — use `bind:checked` for two-way binding). */
  checked?: boolean;
  disabled?: boolean;
  name?: string;
  value?: string;
  /** Extra classes, merged with the base `.switch-row` on the label (string only). */
  class?: string;
  /** Trailing content after the toggle (Svelte snippet). */
  children?: Snippet;
}

// ---------------------------------------------------------------------------
// FormField / InputGroup
// ---------------------------------------------------------------------------

export interface FormFieldProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Field label: string or snippet. Rendered as `<label class="field__label">`
   * when `htmlFor` is given, otherwise as `<p class="field__label">`. */
  label?: ContentProp;
  htmlFor?: string;
  /** Append the required marker (`<span class="req">*</span>`). */
  required?: boolean;
  /** Hint line (`.field__hint`): string or snippet. */
  hint?: ContentProp;
  /** Error line (`.field__error`): string or snippet. */
  error?: ContentProp;
  /** Adds `.field.is-invalid` (danger label + visible error). */
  invalid?: boolean;
  /** Extra classes, merged with the base `.field` (string only). */
  class?: string;
  /** The control (Input/Select/Textarea/custom). */
  children?: Snippet;
}

export interface InputGroupProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Leading addon (`.input-group__addon`): text, symbol or icon. */
  addon?: ContentProp;
  /** Extra classes, merged with the base `.input-group` (string only). */
  class?: string;
  /** The input (and any trailing controls). */
  children?: Snippet;
}