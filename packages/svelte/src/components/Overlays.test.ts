import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import Modal from "./Modal.svelte";
import Drawer from "./Drawer.svelte";
import ToastFire from "./__ToastFire.svelte";
import ToastHarness from "./__ToastHarness.svelte";
import { textSnippet } from "../testUtils.js";
import type { ToastOptions } from "../contexts.js";

/** Wait until a selector matches in the document and return the element. */
async function waitForEl(selector: string): Promise<HTMLElement> {
  await waitFor(() => expect(document.querySelector(selector)).not.toBeNull());
  return document.querySelector(selector) as HTMLElement;
}

describe("Modal", () => {
  it("renders nothing while closed (SSR-safe, no portal)", () => {
    const { container } = render(Modal, {
      props: { open: false, onOpenChange: () => undefined, children: textSnippet("body") },
    });
    // The closed branch leaves only a comment placeholder — assert text,
    // not innerHTML.
    expect(container.textContent).toBe("");
    expect(document.querySelector(".modal")).toBeNull();
  });

  it("moves into body and becomes visible (is-open) when opened", async () => {
    render(Modal, {
      props: {
        open: true,
        onOpenChange: () => undefined,
        title: "Provision operator",
        description: "Issue a token.",
        children: textSnippet("body content"),
      },
    });

    const modal = await waitForEl(".modal");
    await waitFor(() => expect(modal.className).toContain("is-open"));

    expect(document.body.contains(modal)).toBe(true);
    expect(modal.getAttribute("role")).toBe("dialog");
    expect(modal.getAttribute("aria-modal")).toBe("true");
    expect(screen.getByRole("heading", { name: "Provision operator" })).not.toBeNull();
    expect(
      document.querySelector(".modal__head p")!.textContent
    ).toBe("Issue a token.");
    expect(document.querySelector(".modal__body")!.textContent).toBe(
      "body content"
    );
  });

  it("closes on Escape via onOpenChange(false)", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Modal, {
      props: {
        open: true,
        onOpenChange,
        title: "Confirm",
        children: textSnippet("x"),
      },
    });
    await waitForEl(".modal");

    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes on backdrop click but not on box click", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Modal, {
      props: {
        open: true,
        onOpenChange,
        title: "Confirm",
        children: textSnippet("content"),
      },
    });
    const modal = await waitForEl(".modal");

    // Click inside the box: the event target is not the backdrop itself.
    await user.click(document.querySelector(".modal__box")!);
    expect(onOpenChange).not.toHaveBeenCalled();

    await user.click(modal);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("close button calls onOpenChange(false)", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Modal, {
      props: {
        open: true,
        onOpenChange,
        title: "Confirm",
        children: textSnippet("x"),
      },
    });
    await waitForEl(".modal");

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("renders footer and wide modifier", async () => {
    render(Modal, {
      props: {
        open: true,
        wide: true,
        onOpenChange: () => undefined,
        footer: "Go",
        children: textSnippet("x"),
      },
    });
    const modal = await waitForEl(".modal");
    expect(modal.className).toContain("modal--wide");
    expect(document.querySelector(".modal__foot")!.textContent).toBe("Go");
  });
});

describe("Drawer", () => {
  it("renders nothing while closed (SSR-safe, no portal)", () => {
    const { container } = render(Drawer, {
      props: { open: false, onOpenChange: () => undefined, children: textSnippet("body") },
    });
    expect(container.textContent).toBe("");
    expect(document.querySelector(".settings")).toBeNull();
    expect(document.querySelector(".settings-backdrop")).toBeNull();
  });

  it("moves into body and becomes visible (is-open) when opened", async () => {
    render(Drawer, {
      props: {
        open: true,
        onOpenChange: () => undefined,
        eyebrow: "Appearance",
        title: "Settings",
        children: textSnippet("content"),
      },
    });

    const aside = await waitForEl(".settings");
    await waitFor(() => expect(aside.className).toContain("is-open"));

    expect(document.querySelector(".settings-backdrop")).not.toBeNull();
    expect(aside.getAttribute("role")).toBe("dialog");
    expect(aside.getAttribute("aria-modal")).toBe("true");
    expect(document.querySelector(".settings__head h2")!.textContent).toBe(
      "Settings"
    );
    expect(
      document.querySelector(".settings__head .eyebrow")!.textContent
    ).toBe("Appearance");
    expect(document.querySelector(".settings__body")!.textContent).toBe(
      "content"
    );
  });

  it("toggles body.settings-open while mounted", async () => {
    render(Drawer, {
      props: { open: true, onOpenChange: () => undefined, children: textSnippet("x") },
    });
    await waitForEl(".settings");
    expect(document.body.classList.contains("settings-open")).toBe(true);
  });

  it("closes on Escape via onOpenChange(false)", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Drawer, {
      props: { open: true, onOpenChange, title: "Settings", children: textSnippet("x") },
    });
    await waitForEl(".settings");

    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes on backdrop click", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Drawer, {
      props: { open: true, onOpenChange, title: "Settings", children: textSnippet("x") },
    });
    await waitForEl(".settings");

    await user.click(document.querySelector(".settings-backdrop")!);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("close button calls onOpenChange(false)", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(Drawer, {
      props: { open: true, onOpenChange, title: "Settings", children: textSnippet("x") },
    });
    // Wait for the open transition: while `aria-hidden` is set (pre-rAF),
    // role queries skip the aside subtree.
    const aside = await waitForEl(".settings");
    await waitFor(() => expect(aside.className).toContain("is-open"));

    await user.click(screen.getByRole("button", { name: "Close settings" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("head prop replaces the default head (close button ignored)", async () => {
    render(Drawer, {
      props: {
        open: true,
        onOpenChange: () => undefined,
        title: "Settings",
        head: "Custom head",
        children: textSnippet("x"),
      },
    });
    const aside = await waitForEl(".settings");
    expect(document.querySelector(".settings__head")).toBeNull();
    expect(aside.textContent).toContain("Custom head");
    expect(
      screen.queryByRole("button", { name: "Close settings" })
    ).toBeNull();
  });
});

describe("ToastProvider / useToast", () => {
  it("throws when used outside the provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(ToastFire)).toThrow(/ToastProvider/);
    spy.mockRestore();
  });

  it("renders no stack until the first toast", () => {
    render(ToastHarness);
    expect(document.querySelector(".toast-stack")).toBeNull();
  });

  it("shows a toast with tone class, title and message", async () => {
    const user = userEvent.setup();
    render(ToastHarness, {
      props: {
        options: {
          title: "BACKUP VERIFIED",
          message: "All 12 vaults passed.",
          tone: "ok",
        } satisfies ToastOptions,
      },
    });
    await user.click(screen.getByRole("button", { name: "fire" }));

    const stack = await waitForEl(".toast-stack");
    expect(stack.getAttribute("role")).toBe("status");

    const toast = document.querySelector(".toast") as HTMLElement;
    expect(toast.className).toContain("toast--ok");
    expect(toast.querySelector("strong")!.textContent).toBe("BACKUP VERIFIED");
    expect(toast.querySelector("p")!.textContent).toBe("All 12 vaults passed.");
  });

  it("danger tone gets role=alert", async () => {
    const user = userEvent.setup();
    render(ToastHarness, {
      props: { options: { tone: "danger", message: "breach" } },
    });
    await user.click(screen.getByRole("button", { name: "fire" }));
    expect(document.querySelector(".toast")!.getAttribute("role")).toBe("alert");
  });

  it("auto-dismisses after the duration (leave animation then removal)", async () => {
    const user = userEvent.setup();
    render(ToastHarness, {
      props: { options: { message: "short lived", duration: 40 } },
    });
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
    render(ToastHarness, {
      props: { options: { message: "sticky", duration: 0 } },
    });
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
    render(ToastHarness, {
      props: {
        options: {
          message: "with action",
          actionLabel: "Undo",
          onAction,
          duration: 0,
        },
      },
    });
    await user.click(screen.getByRole("button", { name: "fire" }));

    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(document.querySelector(".toast")).toBeNull();
    });
  });
});
