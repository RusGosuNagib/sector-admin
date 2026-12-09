const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

export interface FocusTrapOptions {
  /** Called on Escape. */
  onClose?: () => void;
  /** Element to focus when the trap activates (defaults to the first
   * focusable element inside the container). */
  initialFocus?: HTMLElement | null;
}

/**
 * Traps Tab focus inside `container`, handles Escape, focuses the first
 * focusable element (or `initialFocus`) on activation and restores focus to
 * the previously focused element on deactivation.
 *
 * Returns a detach function — components call it from an `$effect` cleanup:
 * `$effect(() => { if (!open) return; return createFocusTrap(el, {...}); })`.
 * Plain module (no runes) so it compiles the same everywhere.
 */
export function createFocusTrap(
  container: HTMLElement,
  { onClose, initialFocus }: FocusTrapOptions = {}
): () => void {
  const restoreTo =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;

  const target =
    initialFocus ?? container.querySelector<HTMLElement>(FOCUSABLE);
  (target ?? container).focus?.();

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose?.();
      return;
    }
    if (event.key !== "Tab") return;

    const focusables = Array.from(
      container.querySelectorAll<HTMLElement>(FOCUSABLE)
    ).filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (focusables.length === 0) return;

    const first = focusables[0]!;
    const last = focusables[focusables.length - 1]!;
    const activeEl = document.activeElement;

    if (event.shiftKey) {
      if (activeEl === first || !container.contains(activeEl)) {
        event.preventDefault();
        last.focus();
      }
    } else if (activeEl === last || !container.contains(activeEl)) {
      event.preventDefault();
      first.focus();
    }
  }

  document.addEventListener("keydown", onKeyDown, true);
  return () => {
    document.removeEventListener("keydown", onKeyDown, true);
    restoreTo?.focus?.();
  };
}