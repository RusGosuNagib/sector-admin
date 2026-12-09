import { forwardRef } from "react";
import { classNames } from "@sector-ui/core";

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

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  /** Rendered element (default `p`). */
  as?: TextElement;
  tone?: TextTone;
  /** Font size via the template's `.fs-*` utilities (px). */
  size?: TextSize;
  mono?: boolean;
  eyebrow?: boolean;
  strong?: boolean;
  nowrap?: boolean;
  className?: string;
}

const TONE_CLASS: Record<Exclude<TextTone, "default">, string> = {
  muted: "muted",
  dim: "dim",
  accent: "accent",
  ok: "ok",
  info: "info",
  warn: "warn",
  danger: "danger",
};

/**
 * Typography primitive built from the template's utility classes
 * (`.muted`, `.fs-12`, `.mono`, `.eyebrow`, …) — no new styles.
 */
export const Text = forwardRef<HTMLElement, TextProps>(function Text(
  {
    as: Element = "p",
    tone = "default",
    size,
    mono = false,
    eyebrow = false,
    strong = false,
    nowrap = false,
    className,
    children,
    ...rest
  },
  ref
) {
  // Union of intrinsic tags makes the ref type unassignable; ElementType
  // accepts the forwarded ref without narrowing per tag.
  const Component = Element as React.ElementType;
  return (
    <Component
      ref={ref}
      className={classNames(
        eyebrow ? "eyebrow" : undefined,
        tone !== "default" && TONE_CLASS[tone],
        size != null && `fs-${size}`,
        mono && "mono",
        strong && "strong",
        nowrap && "nowrap",
        className
      )}
      {...rest}
    >
      {children}
    </Component>
  );
});
