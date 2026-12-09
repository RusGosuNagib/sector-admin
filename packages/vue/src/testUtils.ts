/**
 * Test-only helpers (not part of the build entries).
 */

/** Poll `check` until true (mirrors @testing-library/react's waitFor). */
export async function waitFor(
  check: () => boolean,
  { timeout = 2000, interval = 10 }: { timeout?: number; interval?: number } = {}
): Promise<void> {
  const start = Date.now();
  while (!check()) {
    if (Date.now() - start > timeout) {
      throw new Error("waitFor timed out");
    }
    await new Promise((resolve) => setTimeout(resolve, interval));
  }
}

/** Click a DOM node (works for teleported content outside the wrapper). */
export function clickEl(el: Element | null): void {
  if (!el) throw new Error("clickEl: element not found");
  (el as HTMLElement).click();
}