import type { ControlledValue } from "./types.js";

/**
 * Join class names, skipping falsy values. Mirrors the `clsx`-style API
 * without the dependency.
 */
export function classNames(
  ...args: Array<string | false | null | undefined>
): string {
  return args.filter(Boolean).join(" ");
}

/** Clamp a number into an inclusive range. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

let counter = 0;

/** Generate a stable-ish unique id (client-side; SSR-safe fallback). */
export function createId(prefix = "sector"): string {
  counter += 1;
  return `${prefix}-${counter}`;
}

/**
 * Resolve a controlled/uncontrolled prop pair.
 * Returns the controlled value when provided, otherwise the internal one.
 */
export function resolveControlled<TValue>(
  controlled: TValue | undefined,
  internal: TValue
): ControlledValue<TValue> {
  if (controlled !== undefined) {
    return { controlled: true, value: controlled };
  }
  return { controlled: false, value: internal };
}

/** True when the value is a plain function (event handler guard). */
export function isHandler<T extends (...args: never[]) => unknown>(
  value: T | undefined
): value is T {
  return typeof value === "function";
}

/** Run a handler if present (no-op otherwise). */
export function callHandler<TArgs extends unknown[]>(
  handler: ((...args: TArgs) => void) | undefined,
  ...args: TArgs
): void {
  if (isHandler(handler)) handler(...args);
}

/**
 * Minimal SSR guard: true when running in a browser-like environment.
 * Components must not touch window/document during server render.
 */
export function isBrowser(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof document !== "undefined"
  );
}