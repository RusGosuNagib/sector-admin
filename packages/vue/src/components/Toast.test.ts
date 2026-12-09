import { describe, expect, it, vi, afterEach } from "vitest";
import { defineComponent, h, nextTick } from "vue";
import { mount, type VueWrapper } from "@vue/test-utils";
import { ToastProvider } from "./Toast.js";
import { useToast, type ToastOptions } from "../composables/useToast.js";
import { waitFor } from "../testUtils.js";

function fireButton(props: ToastOptions = {}) {
  return defineComponent({
    setup() {
      const { toast } = useToast();
      return () =>
        h(
          "button",
          { type: "button", class: "fire-btn", onClick: () => toast(props) },
          "fire"
        );
    },
  });
}

let current: VueWrapper | null = null;

function mountProvider(props: ToastOptions = {}) {
  current = mount(ToastProvider, {
    slots: { default: () => h(fireButton(props)) },
    attachTo: document.body,
  });
  return current;
}

function clickFire(): HTMLElement {
  const btn = document.querySelector<HTMLElement>(".fire-btn");
  if (!btn) throw new Error("fire button not found");
  btn.click();
  return btn;
}

afterEach(() => {
  current?.unmount();
  current = null;
});

describe("ToastProvider / useToast", () => {
  it("throws when used outside the provider", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    let threw = false;
    try {
      current = mount(fireButton());
    } catch {
      threw = true;
    }
    const logged = errorSpy.mock.calls.some((call) =>
      /ToastProvider/.test(String((call[0] as Error)?.message ?? call[0]))
    );
    expect(threw || logged).toBe(true);
    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it("renders no toast stack until a toast is fired", () => {
    mountProvider();
    expect(document.querySelector(".toast-stack")).toBeNull();
    expect(document.querySelector(".toast")).toBeNull();
  });

  it("shows a toast with the default title, message and status region", async () => {
    mountProvider({ message: "Deploy finished" });
    clickFire();
    await waitFor(() => document.querySelector(".toast") !== null);

    const stack = document.querySelector(".toast-stack")!;
    expect(stack.getAttribute("role")).toBe("status");
    expect(stack.getAttribute("aria-live")).toBe("polite");
    expect(document.querySelector(".toast strong")!.textContent).toBe(
      "System notice"
    );
    expect(document.querySelector(".toast p")!.textContent).toBe(
      "Deploy finished"
    );
  });

  it("applies tone modifiers and role=alert only for danger", async () => {
    mountProvider({ message: "Careful", tone: "warn" });
    clickFire();
    await waitFor(() => document.querySelector(".toast") !== null);
    expect(document.querySelector(".toast")!.className).toContain("toast--warn");
    expect(document.querySelector(".toast")!.getAttribute("role")).toBeNull();
  });

  it("danger toasts get role=alert", async () => {
    mountProvider({ message: "Breach", tone: "danger" });
    clickFire();
    await waitFor(() => document.querySelector(".toast") !== null);
    const toast = document.querySelector(".toast")!;
    expect(toast.className).toContain("toast--danger");
    expect(toast.getAttribute("role")).toBe("alert");
  });

  it("plays the leave animation on dismiss and removes the toast", async () => {
    vi.useFakeTimers();
    try {
      mountProvider({ message: "Bye" });
      clickFire();
      await nextTick();

      const close = document.querySelector<HTMLElement>(".toast__close")!;
      close.click();
      await nextTick();
      expect(document.querySelector(".toast")!.className).toContain(
        "is-leaving"
      );

      vi.advanceTimersByTime(300);
      await nextTick();
      expect(document.querySelector(".toast")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("fires the action callback and dismisses on action click", async () => {
    vi.useFakeTimers();
    try {
      const onAction = vi.fn();
      mountProvider({ message: "Sync failed", actionLabel: "Retry", onAction });
      clickFire();
      await nextTick();

      const action = document.querySelector<HTMLElement>(".toast__action")!;
      action.click();
      expect(onAction).toHaveBeenCalledTimes(1);
      await nextTick();
      expect(document.querySelector(".toast")!.className).toContain(
        "is-leaving"
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it("accepts a plain string shorthand", async () => {
    current = mount(ToastProvider, {
      slots: {
        default: () =>
          h(
            defineComponent({
              setup() {
                const { toast } = useToast();
                return () =>
                  h(
                    "button",
                    {
                      type: "button",
                      class: "fire-btn",
                      onClick: () => toast("Quick note"),
                    },
                    "fire"
                  );
              },
            })
          ),
      },
      attachTo: document.body,
    });
    clickFire();
    await waitFor(() => document.querySelector(".toast") !== null);
    expect(document.querySelector(".toast p")!.textContent).toBe("Quick note");
  });
});