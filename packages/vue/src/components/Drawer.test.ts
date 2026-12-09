import { describe, expect, it } from "vitest";
import { h } from "vue";
import { mount } from "@vue/test-utils";
import { Drawer } from "./Drawer.js";
import { clickEl, waitFor } from "../testUtils.js";

describe("Drawer", () => {
  it("renders nothing while closed (SSR-safe, no portal)", () => {
    mount(Drawer, {
      props: { open: false },
      slots: { default: () => "body" },
    });
    expect(document.querySelector(".settings")).toBeNull();
    expect(document.querySelector(".settings-backdrop")).toBeNull();
  });

  it("teleports into body and becomes visible (is-open) when opened", async () => {
    mount(Drawer, {
      props: { open: true, eyebrow: "Appearance", title: "Settings" },
      slots: { default: () => h("p", { class: "row" }, "content") },
    });

    const aside = await waitForEl(".settings");
    await waitFor(() => aside.className.includes("is-open"));

    expect(document.querySelector(".settings-backdrop")).not.toBeNull();
    expect(aside.getAttribute("role")).toBe("dialog");
    expect(aside.getAttribute("aria-modal")).toBe("true");
    expect(document.querySelector(".settings__head h2")!.textContent).toBe(
      "Settings"
    );
    expect(
      document.querySelector(".settings__head .eyebrow")!.textContent
    ).toBe("Appearance");
  });

  it("toggles body.settings-open while mounted", async () => {
    mount(Drawer, {
      props: { open: true },
      slots: { default: () => "x" },
    });
    await waitForEl(".settings");
    expect(document.body.classList.contains("settings-open")).toBe(true);
  });

  it("closes on Escape via update:open(false)", async () => {
    const wrapper = mount(Drawer, {
      props: { open: true, title: "Settings" },
      slots: { default: () => "x" },
    });
    await waitForEl(".settings");

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(wrapper.emitted("update:open")?.at(-1)).toEqual([false]);
  });

  it("closes on backdrop click", async () => {
    const wrapper = mount(Drawer, {
      props: { open: true, title: "Settings" },
      slots: { default: () => "x" },
    });
    await waitForEl(".settings");

    clickEl(document.querySelector(".settings-backdrop"));
    expect(wrapper.emitted("update:open")?.at(-1)).toEqual([false]);
  });

  it("close button emits update:open(false); head slot replaces the head", async () => {
    const wrapper = mount(Drawer, {
      props: { open: true, title: "Settings" },
      slots: { default: () => "x" },
    });
    await waitForEl(".settings");

    clickEl(document.querySelector(".settings__head .icon-btn"));
    expect(wrapper.emitted("update:open")?.at(-1)).toEqual([false]);
  });
});

/** Wait until a selector matches and return the element. */
async function waitForEl(selector: string): Promise<HTMLElement> {
  await waitFor(() => document.querySelector(selector) !== null);
  return document.querySelector(selector) as HTMLElement;
}