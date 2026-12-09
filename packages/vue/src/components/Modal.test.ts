import { describe, expect, it } from "vitest";
import { h } from "vue";
import { mount } from "@vue/test-utils";
import { Modal } from "./Modal.js";
import { clickEl, waitFor } from "../testUtils.js";

describe("Modal", () => {
  it("renders nothing while closed (SSR-safe, no portal)", () => {
    mount(Modal, {
      props: { open: false },
      slots: { default: () => "body" },
    });
    expect(document.querySelector(".modal")).toBeNull();
  });

  it("teleports into body and becomes visible (is-open) when opened", async () => {
    mount(Modal, {
      props: { open: true, title: "Provision operator", description: "Issue a token." },
      slots: { default: () => h("p", {}, "body content") },
    });

    const modal = await waitForEl(".modal");
    await waitFor(() =>
      modal.className.includes("is-open")
    );

    expect(document.body.contains(modal)).toBe(true);
    expect(modal.getAttribute("role")).toBe("dialog");
    expect(modal.getAttribute("aria-modal")).toBe("true");
    expect(document.querySelector(".modal__head h2")!.textContent).toBe(
      "Provision operator"
    );
    expect(document.querySelector(".modal__box .modal__body")!.textContent).toBe(
      "body content"
    );
  });

  it("closes on Escape via update:open(false)", async () => {
    const wrapper = mount(Modal, {
      props: { open: true, title: "Confirm" },
      slots: { default: () => "x" },
    });
    await waitForEl(".modal");

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(wrapper.emitted("update:open")?.at(-1)).toEqual([false]);
  });

  it("closes on backdrop click but not on box click", async () => {
    const wrapper = mount(Modal, {
      props: { open: true, title: "Confirm" },
      slots: { default: () => h("p", { class: "inner" }, "content") },
    });
    const modal = await waitForEl(".modal");

    document
      .querySelector(".modal .inner")!
      .dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(wrapper.emitted("update:open")).toBeUndefined();

    modal.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(wrapper.emitted("update:open")?.at(-1)).toEqual([false]);
  });

  it("close button emits update:open(false)", async () => {
    const wrapper = mount(Modal, {
      props: { open: true, title: "Confirm" },
      slots: { default: () => "x" },
    });
    await waitForEl(".modal");

    clickEl(document.querySelector(".modal__head .icon-btn"));
    expect(wrapper.emitted("update:open")?.at(-1)).toEqual([false]);
  });

  it("renders footer and wide modifier", async () => {
    mount(Modal, {
      props: { open: true, wide: true },
      slots: {
        default: () => "x",
        footer: () => h("button", {}, "Go"),
      },
    });
    const modal = await waitForEl(".modal");
    expect(modal.className).toContain("modal--wide");
    expect(document.querySelector(".modal__foot")!.textContent).toBe("Go");
  });
});

/** Wait until a selector matches and return the element. */
async function waitForEl(selector: string): Promise<HTMLElement> {
  await waitFor(() => document.querySelector(selector) !== null);
  return document.querySelector(selector) as HTMLElement;
}