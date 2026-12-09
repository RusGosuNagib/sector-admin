import { watch, type Ref } from "vue";

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

export interface FocusTrapOptions {
  /** Whether the trap is active. */
  active: Ref<boolean>;
  /** Called on Escape. */
  onClose?: () => void;
  /** Element to focus when the trap activates (defaults to first focusable). */
  initialFocus?: Ref<HTMLElement | null>;
}

/**
 * Traps Tab focus inside `containerRef` while `active`, handles Escape,
 * focuses the first focusable element (or `initialFocus`) on activation and
 * restores focus to the previously focused element on deactivation.
 * SSR-safe: all DOM access happens inside the watcher (post-flush).
 * Port of the React `useFocusTrap` hook.
 */
export function useFocusTrap(
  containerRef: Ref<HTMLElement | null>,
  { active, onClose, initialFocus }: FocusTrapOptions
): void {
  watch(
    [active, containerRef],
    ([isActive, container], _prev, onCleanup) => {
      if (!isActive || !container) return;

      const restore =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;

      const target =
        initialFocus?.value ?? container.querySelector<HTMLElement>(FOCUSABLE);
      (target ?? container).focus?.();

      function onKeyDown(event: KeyboardEvent) {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose?.();
          return;
        }
        if (event.key !== "Tab") return;

        const focusables = Array.from(
          container!.querySelectorAll<HTMLElement>(FOCUSABLE)
        ).filter(
          (el) => el.offsetParent !== null || el === document.activeElement
        );
        if (focusables.length === 0) return;

        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        const activeEl = document.activeElement;

        if (event.shiftKey) {
          if (activeEl === first || !container!.contains(activeEl)) {
            event.preventDefault();
            last.focus();
          }
        } else if (activeEl === last || !container!.contains(activeEl)) {
          event.preventDefault();
          first.focus();
        }
      }

      document.addEventListener("keydown", onKeyDown, true);
      onCleanup(() => {
        document.removeEventListener("keydown", onKeyDown, true);
        restore?.focus?.();
      });
    },
    { flush: "post" }
  );
}