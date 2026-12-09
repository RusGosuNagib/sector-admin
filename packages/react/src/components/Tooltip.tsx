import { cloneElement, isValidElement } from "react";
import type { ReactElement } from "react";

export interface TooltipProps {
  /** Tooltip text (rendered via the template's `data-tip` CSS). */
  tip: string;
  /** A single element; `data-tip` is merged onto it. */
  children: ReactElement<Record<string, unknown>>;
}

/**
 * CSS-only tooltip: clones the child and adds `data-tip`, which the
 * stylesheet renders through `[data-tip]::after` (hover/focus-visible).
 */
export function Tooltip({ tip, children }: TooltipProps) {
  if (!isValidElement(children)) return children;
  return cloneElement(children, { "data-tip": tip });
}
