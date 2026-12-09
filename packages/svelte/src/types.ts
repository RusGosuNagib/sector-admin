import type { HTMLAttributes, SVGAttributes } from "svelte/elements";
import type { Snippet } from "svelte";
import type { IconName } from "@sector-ui/icons";
import type { ItemDescriptor } from "@sector-ui/core";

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

// ---------------------------------------------------------------------------
// Badge / Chip / Spinner / Divider
// ---------------------------------------------------------------------------

export type BadgeVariant = "default" | "danger" | "muted";

export interface BadgeProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "class" | "children"> {
  variant?: BadgeVariant;
  /** Extra classes, merged with the base `.badge` (string only). */
  class?: string;
  /** Badge content (Svelte snippet). */
  children?: Snippet;
}

export type ChipVariant =
  | "default"
  | "accent"
  | "ok"
  | "warn"
  | "danger"
  | "info"
  | "muted";

export interface ChipProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "class" | "children"> {
  variant?: ChipVariant;
  /** Extra classes, merged with the base `.chip` (string only). */
  class?: string;
  /** Chip content (Svelte snippet). */
  children?: Snippet;
}

export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "class" | "children"> {
  size?: SpinnerSize;
  /** Extra classes, merged with the base `.spinner` (string only). */
  class?: string;
}

export interface DividerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Extra classes, merged with the base `.rule` (string only). */
  class?: string;
}

// ---------------------------------------------------------------------------
// Panel / Stat
// ---------------------------------------------------------------------------

export interface PanelProps
  extends Omit<
    HTMLAttributes<HTMLElement>,
    "class" | "children" | "title"
  > {
  /** Heading rendered as `h2.panel__title` (head appears when set). */
  title?: ContentProp;
  /** Muted mono annotation on the right of the head (`.mono.dim`). */
  meta?: ContentProp;
  /** Right-side controls (buttons/chips); takes the head's right slot
   * and wins over `meta`. */
  actions?: ContentProp;
  /** Skip the `.panel__body` wrapper (render children directly). */
  noBody?: boolean;
  /** Extra classes, merged with the base `.panel` (string only). */
  class?: string;
  /** Panel content. */
  children?: Snippet;
}

export interface StatDelta {
  direction?: "up" | "down" | "flat";
  /** Main delta text, e.g. "12.4%". */
  text: ContentProp;
  /** Trailing comparison label, e.g. "VS LAST CYCLE". */
  compare?: ContentProp;
}

export interface StatProps
  extends Omit<HTMLAttributes<HTMLElement>, "class" | "children"> {
  /** KPI label (`.stat__label`). */
  label: ContentProp;
  /** KPI value (`.stat__value`). */
  value: ContentProp;
  icon?: IconName;
  delta?: StatDelta | null;
  /** Inverted "solid" treatment (`.stat--solid`). */
  solid?: boolean;
  /** Optional snippet inside `.stat__spark` (charts stay consumer-side). */
  spark?: Snippet;
  /** Extra classes, merged with the base `.stat` (string only). */
  class?: string;
}

// ---------------------------------------------------------------------------
// Text / Avatar / EmptyState
// ---------------------------------------------------------------------------

export type TextElement = "p" | "span" | "div" | "small" | "strong" | "label";

export type TextTone =
  | "default"
  | "muted"
  | "dim"
  | "accent"
  | "ok"
  | "info"
  | "warn"
  | "danger";

export type TextSize = 8 | 9 | 10 | 11 | 12 | 13 | 14;

export interface TextProps
  extends Omit<HTMLAttributes<HTMLElement>, "class" | "children"> {
  /** Rendered element (default `p`). */
  as?: TextElement;
  tone?: TextTone;
  /** Font size via the template's `.fs-*` utilities (px). */
  size?: TextSize;
  mono?: boolean;
  eyebrow?: boolean;
  strong?: boolean;
  nowrap?: boolean;
  /** Extra classes, merged with the utility classes (string only). */
  class?: string;
  /** Text content (Svelte snippet). */
  children?: Snippet;
}

export type AvatarSize = "sm" | "md" | "lg" | "xl";

export interface AvatarProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "class" | "children"> {
  /** Pre-formatted initials, e.g. "KV". Wins over `name` and children. */
  initials?: string;
  /** Full name; up to two initials are derived when `initials` is absent. */
  name?: string;
  size?: AvatarSize;
  /** Circular crop (`.avatar--round`). */
  round?: boolean;
  /** Extra classes, merged with the base `.avatar` (string only). */
  class?: string;
  /** Fallback content (Svelte snippet) when no initials can be derived. */
  children?: Snippet;
}

export interface EmptyStateProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "title"
  > {
  icon?: IconName;
  /** Bold line (`<strong>`). */
  title?: ContentProp;
  /** Description (`<p>`). */
  description?: ContentProp;
  /** Dashed border variant (`.empty-state.dashed-box`). */
  dashed?: boolean;
  /** Extra classes, merged with the base `.empty-state` (string only). */
  class?: string;
  /** Optional action below the text (buttons, links…). */
  children?: Snippet;
}

// ---------------------------------------------------------------------------
// Alert / Skeleton / Progress / CircularProgress
// ---------------------------------------------------------------------------

export type AlertTone = "default" | "ok" | "warn" | "danger" | "info";

export interface AlertProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "title"
  > {
  tone?: AlertTone;
  /** Bold lead-in rendered as `<strong>`. */
  title?: ContentProp;
  /** Override the tone's default icon. */
  icon?: IconName;
  /** Show the trailing dismiss button (`.alert__close`). */
  dismissible?: boolean;
  /** Called when the dismiss button is clicked. */
  onDismiss?: () => void;
  /** Extra classes, merged with the base `.alert` (string only). */
  class?: string;
  /** Alert body content (Svelte snippet). */
  children?: Snippet;
}

export interface SkeletonProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Bar width in percent (0–100), mapped to the `--v` custom property. */
  width?: number;
  /** Bar height in px (defaults to the stylesheet value). */
  height?: number;
  /** Extra classes, merged with the base `.skeleton` (string only). */
  class?: string;
}

export interface ProgressProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Percent complete (0–100), mapped to the `--v` custom property. */
  value: number;
  /** Extra classes, merged with the base `.meter` (string only). */
  class?: string;
}

export type RingTone = "default" | "ok" | "danger" | "info" | "warn";

export interface CircularProgressProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Percent complete (0–100), mapped to the `--v` custom property. */
  value: number;
  /** Bold center value; defaults to "`{value}%`". */
  valueLabel?: ContentProp;
  /** Muted caption under the value (`.ring__inner small`). */
  label?: ContentProp;
  tone?: RingTone;
  /** Large preset (`.ring--lg`, 124px). */
  large?: boolean;
  /** Custom diameter in px (sets `--size`), wins over `large`. */
  size?: number;
  /** Extra classes, merged with the base `.ring` (string only). */
  class?: string;
}

// ---------------------------------------------------------------------------
// Tooltip
// ---------------------------------------------------------------------------

export interface TooltipProps {
  /** Tooltip text (rendered via the template's `data-tip` CSS). */
  tip: string;
  /** Trigger content (Svelte snippet), rendered inside the `data-tip`
   * wrapper — Svelte cannot inject attributes into an arbitrary child,
   * unlike the clone-based React/Vue adapters. */
  children?: Snippet;
}

// ---------------------------------------------------------------------------
// IconButton
// ---------------------------------------------------------------------------

export interface IconButtonProps
  extends Omit<HTMLAttributes<HTMLButtonElement>, "class" | "children"> {
  icon: IconName;
  /** Accessible name (rendered as `aria-label`). */
  label: string;
  /** Small preset (`.icon-btn--sm`). */
  small?: boolean;
  /** Extra classes, merged with the base `.icon-btn` (string only). */
  class?: string;
}

// ---------------------------------------------------------------------------
// Tabs / TabsPanel / Segmented
// ---------------------------------------------------------------------------

export interface TabsProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Tab definitions (order = visual order). */
  items: ItemDescriptor[];
  /** Current active value (bindable — use `bind:value` for two-way
   * binding; while set, the component follows this prop). */
  value?: string;
  /** Initial value for uncontrolled usage (no `value` prop). */
  defaultValue?: string;
  /** Reports every selection (fires in controlled usage too). */
  onValueChange?: (value: string) => void;
  /** Extra classes, merged with the base `.tabs` (string only). */
  class?: string;
  /** `TabsPanel` elements rendered after the tablist. */
  children?: Snippet;
}

export interface TabsPanelProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Matches the `value` of the corresponding tab item. */
  value: string;
  /** Extra classes, merged with the base `.tab-panel` (string only). */
  class?: string;
  /** Panel content. */
  children?: Snippet;
}

export interface SegmentedProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Segment definitions (order = visual order). */
  items: ItemDescriptor[];
  /** Current active value (bindable — use `bind:value` for two-way
   * binding; while set, the component follows this prop). */
  value?: string;
  /** Initial value for uncontrolled usage (no `value` prop). */
  defaultValue?: string;
  /** Reports every selection (fires in controlled usage too). */
  onValueChange?: (value: string) => void;
  /** Full-width preset (`.segmented--full`). */
  full?: boolean;
  /** Accessible name for the group (`.segmented` has role="group"). */
  ariaLabel?: string;
  /** Extra classes, merged with the base `.segmented` (string only). */
  class?: string;
}

// ---------------------------------------------------------------------------
// Dropdown (+ Item / Link / Separator / Head)
// ---------------------------------------------------------------------------

export interface DropdownProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Trigger content (Svelte snippet). Add `aria-haspopup`/
   * `aria-expanded` to it yourself — Svelte cannot inject attributes into
   * arbitrary children (the React/Vue adapters clone and merge). */
  trigger?: Snippet;
  /** Open state (bindable — use `bind:open` for two-way binding; its
   * initial value doubles as the uncontrolled `defaultOpen`). */
  open?: boolean;
  /** Reports open-state changes (trigger, outside click, Escape, items). */
  onOpenChange?: (open: boolean) => void;
  /** Narrow panel preset (`.dropdown__panel--sm`). */
  small?: boolean;
  /** Extra classes, merged with the base `.dropdown` (string only). */
  class?: string;
  /** `DropdownItem` / `DropdownLink` / `DropdownSeparator` / `DropdownHead`. */
  children?: Snippet;
}

export interface DropdownItemProps
  extends Omit<HTMLAttributes<HTMLButtonElement>, "class" | "children"> {
  /** Leading icon (`.ico` before the label). */
  icon?: IconName;
  /** Danger treatment (`.dropdown__item--danger`). */
  danger?: boolean;
  /** Extra classes, merged with the base `.dropdown__item` (string only). */
  class?: string;
  /** Item content. */
  children?: Snippet;
}

export interface DropdownLinkProps
  extends Omit<HTMLAttributes<HTMLAnchorElement>, "class" | "children"> {
  /** Link target (rendered on the `<a>`; Svelte's HTMLAttributes has no
   * anchor-specific props, unlike React's AnchorHTMLAttributes). */
  href?: string;
  /** Leading icon (`.ico` before the label). */
  icon?: IconName;
  /** Danger treatment (`.dropdown__item--danger`). */
  danger?: boolean;
  /** Extra classes, merged with the base `.dropdown__item` (string only). */
  class?: string;
  /** Link content. */
  children?: Snippet;
}

export interface DropdownSeparatorProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Extra classes, merged with the base `.dropdown__sep` (string only). */
  class?: string;
}

export interface DropdownHeadProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Extra classes, merged with the base `.dropdown__head` (string only). */
  class?: string;
  /** Head content. */
  children?: Snippet;
}

// ---------------------------------------------------------------------------
// Modal / Drawer
// ---------------------------------------------------------------------------

export interface ModalProps {
  /** Open state (bindable — use `bind:open` for two-way binding). */
  open?: boolean;
  /** Reports open-state changes (Escape, backdrop, close button). */
  onOpenChange?: (open: boolean) => void;
  /** Heading rendered as `h2` inside `.modal__head`: string or snippet. */
  title?: ContentProp;
  /** Muted description under the heading: string or snippet. */
  description?: ContentProp;
  /** Actions row (`.modal__foot`), e.g. Cancel/Confirm: string or snippet. */
  footer?: ContentProp;
  /** Wider box preset (`.modal--wide`). */
  wide?: boolean;
  /** Close when the backdrop is clicked (default true). */
  closeOnBackdrop?: boolean;
  /** Show the close button in the head (default true). */
  closable?: boolean;
  /** Override the auto-generated `aria-labelledby` target. */
  labelledBy?: string;
  /** Extra classes on `.modal__box` (string only). */
  class?: string;
  /** Dialog body content. */
  children?: Snippet;
}

export interface DrawerProps {
  /** Open state (bindable — use `bind:open` for two-way binding). */
  open?: boolean;
  /** Reports open-state changes (Escape, backdrop, close button). */
  onOpenChange?: (open: boolean) => void;
  /** Accent eyebrow above the title (`.eyebrow--accent`): string or
   * snippet. */
  eyebrow?: ContentProp;
  /** Heading rendered as `h2` inside `.settings__head`: string or snippet. */
  title?: ContentProp;
  /** Replaces the default head entirely (eyebrow/title/close are ignored):
   * string or snippet. */
  head?: ContentProp;
  /** Show the close button (default true; ignored when `head` is set). */
  closable?: boolean;
  /** Override the auto-generated `aria-labelledby` target. */
  labelledBy?: string;
  /** Extra classes on the aside (string only). */
  class?: string;
  /** Drawer body content. */
  children?: Snippet;
}

// ---------------------------------------------------------------------------
// Toast (types live in contexts.ts — re-exported for the public API)
// ---------------------------------------------------------------------------

export type { ToastApi, ToastOptions, ToastTone } from "./contexts.js";