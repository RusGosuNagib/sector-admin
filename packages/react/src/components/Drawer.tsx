import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ReactNode } from "react";
import { callHandler, classNames, isBrowser } from "@sector-ui/core";
import { useFocusTrap } from "../hooks/useFocusTrap.js";
import { IconButton } from "./IconButton.js";

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Accent eyebrow above the title (`.eyebrow--accent`). */
  eyebrow?: ReactNode;
  /** Heading rendered as `h2` inside `.settings__head`. */
  title?: ReactNode;
  /** Replaces the default head entirely (eyebrow/title/close are ignored). */
  head?: ReactNode;
  /** Show the close button (default true; ignored when `head` is set). */
  closable?: boolean;
  /** Override the auto-generated `aria-labelledby` target. */
  labelledBy?: string;
  /** Extra classes on the aside. */
  className?: string;
  children?: ReactNode;
}

const EXIT_MS = 260;

/**
 * Right-side settings drawer (`.settings` + `.settings-backdrop`),
 * mirroring the template's appearance panel. Portalled after mount,
 * Escape + focus trap + focus restoration, and toggles `body.settings-open`
 * (which the stylesheet uses to reveal the backdrop).
 */
export function Drawer({
  open,
  onOpenChange,
  eyebrow,
  title,
  head,
  closable = true,
  labelledBy,
  className,
  children,
}: DrawerProps) {
  const autoId = useId();
  const titleId = labelledBy ?? `${autoId}-title`;
  const asideRef = useRef<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    setVisible(false);
    const timer = setTimeout(() => setMounted(false), EXIT_MS);
    return () => clearTimeout(timer);
  }, [open]);

  // The stylesheet reveals the backdrop via `body.settings-open`.
  useEffect(() => {
    if (!isBrowser() || !mounted) return;
    document.body.classList.add("settings-open");
    return () => document.body.classList.remove("settings-open");
  }, [mounted]);

  useFocusTrap(asideRef, {
    active: mounted,
    onClose: () => callHandler(onOpenChange, false),
  });

  if (!mounted || !isBrowser()) return null;

  return createPortal(
    <>
      <div
        className="settings-backdrop"
        onClick={() => callHandler(onOpenChange, false)}
        aria-hidden="true"
      />
      <aside
        ref={asideRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={visible ? undefined : true}
        className={classNames("settings", visible && "is-open", className)}
      >
        {head != null ? (
          head
        ) : (
          <div className="settings__head">
            <div>
              {eyebrow != null && (
                <p className="eyebrow eyebrow--accent">{eyebrow}</p>
              )}
              {title != null && <h2 id={titleId}>{title}</h2>}
            </div>
            {closable && (
              <IconButton
                icon="close"
                label="Close settings"
                onClick={() => callHandler(onOpenChange, false)}
              />
            )}
          </div>
        )}
        <div className="settings__body">{children}</div>
      </aside>
    </>,
    document.body
  );
}
