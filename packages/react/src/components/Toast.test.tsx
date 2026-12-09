import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider, useToast } from "./Toast.js";
import type { ToastOptions } from "./Toast.js";

function FireButton({ label = "fire", ...options }: ToastOptions & { label?: string }) {
  const { toast } = useToast();
  return (
    <button type="button" onClick={() => toast(options)}>
      {label}
    </button>
  );
}

function renderProvider(buttonProps: Record<string, unknown> = {}) {
  return render(
    <ToastProvider>
      <FireButton {...buttonProps} />
    </ToastProvider>
  );
}

describe("ToastProvider / useToast", () => {
  it("throws when used outside the provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<FireButton />)).toThrow(/ToastProvider/);
    spy.mockRestore();
  });

  it("renders no stack until the first toast", () => {
    renderProvider();
    expect(document.querySelector(".toast-stack")).toBeNull();
  });

  it("shows a toast with tone class, title and message", async () => {
    const user = userEvent.setup();
    renderProvider({
      title: "BACKUP VERIFIED",
      message: "All 12 vaults passed.",
      tone: "ok",
    });
    await user.click(screen.getByRole("button", { name: "fire" }));

    const stack = document.querySelector(".toast-stack");
    expect(stack).not.toBeNull();
    expect(stack!.getAttribute("role")).toBe("status");

    const toast = document.querySelector(".toast") as HTMLElement;
    expect(toast.className).toContain("toast--ok");
    expect(toast.querySelector("strong")!.textContent).toBe("BACKUP VERIFIED");
    expect(toast.querySelector("p")!.textContent).toBe("All 12 vaults passed.");
  });

  it("danger tone gets role=alert", async () => {
    const user = userEvent.setup();
    renderProvider({ tone: "danger", message: "breach" });
    await user.click(screen.getByRole("button", { name: "fire" }));
    expect(document.querySelector(".toast")!.getAttribute("role")).toBe("alert");
  });

  it("auto-dismisses after the duration (leave animation then removal)", async () => {
    const user = userEvent.setup();
    renderProvider({ message: "short lived", duration: 40 });
    await user.click(screen.getByRole("button", { name: "fire" }));

    await waitFor(() => {
      expect(document.querySelector(".toast")!.className).toContain("is-leaving");
    });
    await waitFor(() => {
      expect(document.querySelector(".toast")).toBeNull();
    });
  });

  it("duration 0 keeps the toast until dismissed manually", async () => {
    const user = userEvent.setup();
    renderProvider({ message: "sticky", duration: 0 });
    await user.click(screen.getByRole("button", { name: "fire" }));

    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(document.querySelector(".toast")).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    await waitFor(() => {
      expect(document.querySelector(".toast")).toBeNull();
    });
  });

  it("action button runs the callback and dismisses", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    renderProvider({ message: "with action", actionLabel: "Undo", onAction, duration: 0 });
    await user.click(screen.getByRole("button", { name: "fire" }));

    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(document.querySelector(".toast")).toBeNull();
    });
  });
});
