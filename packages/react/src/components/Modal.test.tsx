import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Modal } from "./Modal.js";

describe("Modal", () => {
  it("renders nothing while closed (SSR-safe, no portal)", () => {
    const { container } = render(
      <Modal open={false} onOpenChange={() => undefined}>
        body
      </Modal>
    );
    expect(container.innerHTML).toBe("");
    expect(document.querySelector(".modal")).toBeNull();
  });

  it("portals into body and becomes visible (is-open) when opened", async () => {
    render(
      <Modal open onOpenChange={() => {}} title="Provision operator" description="Issue a token.">
        <p>body content</p>
      </Modal>
    );

    const modal = await waitFor(() => {
      const el = document.querySelector(".modal");
      expect(el).not.toBeNull();
      return el as HTMLElement;
    });
    await waitFor(() => {
      expect(modal.className).toContain("is-open");
    });

    expect(document.body.contains(modal)).toBe(true);
    expect(modal.getAttribute("role")).toBe("dialog");
    expect(modal.getAttribute("aria-modal")).toBe("true");
    expect(screen.getByRole("heading", { name: "Provision operator" })).not.toBeNull();
    expect(document.querySelector(".modal__box .modal__body")!.textContent).toBe(
      "body content"
    );
  });

  it("closes on Escape via onOpenChange(false)", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Modal open onOpenChange={onOpenChange} title="Confirm">
        x
      </Modal>
    );
    await waitFor(() => expect(document.querySelector(".modal")).not.toBeNull());

    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes on backdrop click but not on box click", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Modal open onOpenChange={onOpenChange} title="Confirm">
        <p data-testid="inner">content</p>
      </Modal>
    );
    await waitFor(() => expect(document.querySelector(".modal")).not.toBeNull());

    await user.click(screen.getByTestId("inner"));
    expect(onOpenChange).not.toHaveBeenCalled();

    const modal = document.querySelector(".modal") as HTMLElement;
    await user.click(modal);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("close button calls onOpenChange(false)", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Modal open onOpenChange={onOpenChange} title="Confirm">
        x
      </Modal>
    );
    await waitFor(() => expect(document.querySelector(".modal")).not.toBeNull());

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("renders footer and wide modifier", async () => {
    render(
      <Modal open wide onOpenChange={() => undefined} footer={<button>Go</button>}>
        x
      </Modal>
    );
    await waitFor(() => expect(document.querySelector(".modal")).not.toBeNull());
    expect(document.querySelector(".modal")!.className).toContain("modal--wide");
    expect(document.querySelector(".modal__foot")!.textContent).toBe("Go");
  });
});
