import { forwardRef } from "react";
import type { CSSProperties } from "react";
import { ICON_SVG_ATTRS, iconSvg, type IconName } from "@sector-ui/icons";
import { classNames } from "@sector-ui/core";

export interface IconProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Icon key from the Sector icon set (generated from the template). */
  name: IconName;
  /** Override the default 16px box (number = px, or any CSS length). */
  size?: number | string;
}

export interface IconGlyphProps
  extends Omit<React.SVGAttributes<SVGSVGElement>, "children"> {
  name: IconName;
}

/**
 * Raw `<svg>` glyph without the `.ico` wrapper. Matches the template's
 * rendered DOM where `data-icon` sits on a non-`.ico` element
 * (e.g. `.stat__icon`).
 */
export const IconGlyph = forwardRef<SVGSVGElement, IconGlyphProps>(
  function IconGlyph({ name, ...rest }, ref) {
    return (
      <svg
        ref={ref}
        viewBox={ICON_SVG_ATTRS.viewBox}
        fill={ICON_SVG_ATTRS.fill}
        stroke={ICON_SVG_ATTRS.stroke}
        strokeWidth={ICON_SVG_ATTRS.strokeWidth}
        strokeLinecap={ICON_SVG_ATTRS.strokeLinecap}
        strokeLinejoin={ICON_SVG_ATTRS.strokeLinejoin}
        aria-hidden="true"
        {...rest}
        dangerouslySetInnerHTML={{ __html: iconSvg(name) }}
      />
    );
  }
);

/**
 * Renders the exact DOM the template produces after icon hydration:
 * `<span class="ico"><svg …>geometry</svg></span>`.
 */
export const Icon = forwardRef<HTMLSpanElement, IconProps>(function Icon(
  { name, size, className, style, ...rest },
  ref
) {
  const boxStyle: CSSProperties | undefined = size
    ? { width: size, height: size, ...style }
    : style;

  return (
    <span
      ref={ref}
      className={classNames("ico", className)}
      style={boxStyle}
      {...rest}
    >
      <IconGlyph name={name} />
    </span>
  );
});
