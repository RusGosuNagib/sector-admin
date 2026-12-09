/**
 * Sector UI core contracts — framework-agnostic types shared by the
 * React, Vue and Svelte adapters. Kept free of any UI runtime imports.
 */

/** Common size scale. Individual components may support a subset. */
export type ComponentSize = "xs" | "sm" | "md" | "lg" | "xl";

/** Common variant scale. Individual components may support a subset. */
export type ComponentVariant =
  | "default"
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "success"
  | "warning"
  | "info";

/** White-label accent palettes (template presets + custom override). */
export type AccentColor = "yellow" | "cyan" | "red" | "green" | "custom";

/** Theme modes: dark is primary, system follows prefers-color-scheme. */
export type ThemeMode = "dark" | "light" | "system";

/** Resolved theme (after `system` resolution). */
export type ResolvedTheme = "dark" | "light";

/** Semantic status colors used across alerts, badges, toasts. */
export type StatusTone = "accent" | "ok" | "info" | "warn" | "danger" | "muted";

/** Props every Sector UI component should tolerate. */
export interface SectorBaseProps {
  /** Additional CSS classes (appended after component classes). */
  className?: string;
  /** Inline styles. */
  style?: Record<string, string | number>;
  /** Unique id (forwarded to the root element where applicable). */
  id?: string;
  /** Custom data attributes for hooks/tests. */
  "data-testid"?: string;
}

/** A simple item descriptor used by lists, tabs, menus. */
export interface ItemDescriptor<TValue extends string = string> {
  value: TValue;
  label: string;
  disabled?: boolean;
}

/** Direction of a trend indicator (Stat deltas). */
export type TrendDirection = "up" | "down" | "flat";

/** Locale identifiers supported out of the box by the template. */
export type SectorLocale = "en" | "ru";

/** Result of resolving a controlled/uncontrolled value pair. */
export type ControlledValue<TValue> = {
  /** True when the value is driven by the parent (controlled). */
  controlled: boolean;
  value: TValue;
};