import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ReactNode } from "react";
import { callHandler, classNames, isBrowser } from "@sector-ui/core";
import { useFocusTrap } from "../hooks/useFocusTrap.js";
import { IconButton } from "./IconButton.js";

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Heading rendered as `h2` inside `.modal__head`. */
  title?: ReactNode;
  /** Muted description under the heading. */
  description?: ReactNode;
  /** Actions row (`.modal__foot`), e.g. Cancel/Confirm buttons. */
  footer?: ReactNode;
  /** Wider box preset (`.modal--wide`). */
  wide?: boolean;
  /** Close when the backdrop is clicked (default true). */
  closeOnBackdrop?: boolean;
  /** Show the close button in the head (default true). */
  closable?: boolean;
  /** Override the auto-generated `aria-labelledby` target. */
  labelledBy?: string;
  /** Extra classes on `.modal__box`. */
  className?: string;
  children?: ReactNode;
}

const EXIT_MS = 220;

/**
 * Modal dialog (`.modal > .modal__box`), portalled into `document.body`
 * after mount (SSR-safe). Escape + focus trap + focus restoration included;
 * the open/close CSS transition is preserved via a two-phase mount.
 */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  footer,
  wide = false,
  closeOnBackdrop = true,
  closable = true,
  labelledBy,
  className,
  children,
}: ModalProps) {
  const autoId = useId();
  const titleId = labelledBy ?? `${autoId}-title`;
  const boxRef = useRef<HTMLDivElement | null>(null);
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

  useFocusTrap(boxRef, {
    active: mounted,
    onClose: () => callHandler(onOpenChange, false),
  });

  if (!mounted || !isBrowser()) return null;

  return createPortal(
    <div
      className={classNames("modal", wide && "modal--wide", visible && "is-open")}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) {
          callHandler(onOpenChange, false);
        }
      }}
    >
      <div ref={boxRef} className={classNames("modal__box", className)}>
        {(title != null || description != null || closable) && (
          <div className="modal__head">
            <div>
              {title != null && <h2 id={titleId}>{title}</h2>}
              {description != null && <p>{description}</p>}
            </div>
            {closable && (
              <IconButton
                icon="close"
                label="Close"
                onClick={() => callHandler(onOpenChange, false)}
              />
            )}
          </div>
        )}
        <div className="modal__body">{children}</div>
        {footer != null && <div className="modal__foot">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
