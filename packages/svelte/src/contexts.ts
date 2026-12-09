import type { Snippet } from "svelte";

/**
 * Internal context keys shared between composite Svelte components
 * (Tabs ↔ TabsPanel, Dropdown ↔ its items). Not part of the public API.
 */

export const TABS_KEY = Symbol("sector-ui:tabs");
export const DROPDOWN_KEY = Symbol("sector-ui:dropdown");
export const TOAST_KEY = Symbol("sector-ui:toast");

/** Value provided by `Tabs.svelte` for its `TabsPanel` children. */
export interface TabsContextValue {
  /** Current active tab value. */
  value: () => string;
  /** Select a tab (respects controlled/uncontrolled wiring). */
  select: (value: string) => void;
  /** Stable id prefix for the generated tab/panel ids. */
  baseId: string;
}

/** Value provided by `Dropdown.svelte` for its item children. */
export interface DropdownContextValue {
  /** Close the menu (items call this on click). */
  close: () => void;
}

/** Value provided by `ToastProvider.svelte` for `useToast()`. */
export interface ToastApi {
  /** Show a toast; returns its id (accepts a shorthand string message). */
  toast: (options: ToastOptions | string) => string;
  /** Dismiss a toast by id (plays the leave animation). */
  dismiss: (id: string) => void;
}

export type ToastTone = "default" | "ok" | "warn" | "danger";

export interface ToastOptions {
  /** Bold lead-in; defaults to "System notice" (template behavior). */
  title?: string;
  message?: string;
  tone?: ToastTone;
  /** Auto-dismiss delay in ms; `0` keeps the toast until dismissed. Default 4600. */
  duration?: number;
  actionLabel?: string;
  onAction?: () => void;
}

/** Re-exported for the public types module. */
export type { Snippet };
