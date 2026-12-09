import { describe, expect, it, vi } from "vitest";
import { h, nextTick } from "vue";
import { mount } from "@vue/test-utils";
import {
  Dropdown,
  DropdownHead,
  DropdownItem,
  DropdownLink,
  DropdownSeparator,
} from "./Dropdown.js";

function dropdownSlots(triggerProps: Record<string, unknown> = {}) {
  return {
    trigger: () =>
      h(
        "button",
        {
          type: "button",
          class: "icon-btn",
          "aria-label": "Notifications",
          ...triggerProps,
        },
        "bell"
      ),
    default: () => [
      h(DropdownHead, {}, () => h("span", {}, "NOTIFICATIONS")),
      h(DropdownItem, { icon: "check" }, () => "Mark all read"),
      h(DropdownSeparator),
      h(DropdownLink, { href: "/settings", icon: "settings" }, () => "Preferences"),
      h(DropdownItem, { danger: true }, () => "Log out"),
    ],
  };
}

function mountDropdown(props: Record<string, unknown> = {}) {
  return mount(Dropdown, { props, slots: dropdownSlots(), attachTo: document.body });
}

describe("Dropdown", () => {
  it("renders the panel hidden until opened (template is-open mechanism)", () => {
    const wrapper = mountDropdown();
    expect(wrapper.get(".dropdown").classes()).toEqual(["dropdown"]);
    const trigger = wrapper.get("[aria-haspopup]");
    expect(trigger.attributes("aria-haspopup")).toBe("true");
    expect(trigger.attributes("aria-expanded")).toBe("false");
    expect(wrapper.find(".dropdown__panel").exists()).toBe(true);
  });

  it("toggles open state on trigger click and merges aria-expanded", async () => {
    const wrapper = mountDropdown();
    const trigger = wrapper.get("[aria-haspopup]");

    await trigger.trigger("click");
    expect(wrapper.get(".dropdown").classes()).toContain("is-open");
    expect(trigger.attributes("aria-expanded")).toBe("true");

    await trigger.trigger("click");
    expect(wrapper.get(".dropdown").classes()).not.toContain("is-open");
    expect(trigger.attributes("aria-expanded")).toBe("false");
  });

  it("preserves the trigger's own onClick", async () => {
    const onTriggerClick = vi.fn();
    const wrapper = mount(Dropdown, {
      slots: dropdownSlots({ onClick: onTriggerClick }),
    });
    const trigger = wrapper.get("[aria-haspopup]");
    await trigger.trigger("click");
    expect(onTriggerClick).toHaveBeenCalledTimes(1);
    expect(wrapper.get(".dropdown").classes()).toContain("is-open");
  });

  it("closes on outside click", async () => {
    const wrapper = mount(
      {
        render: () =>
          h("div", {}, [
            // Slots are the THIRD argument of h(); `{ slots }` as props
            // would fall through as a plain attribute.
            h(Dropdown, null, dropdownSlots()),
            h("button", { type: "button", class: "outside" }, "outside"),
          ]),
      },
      { attachTo: document.body }
    );
    const trigger = wrapper.get("[aria-haspopup]");
    await trigger.trigger("click");
    expect(wrapper.get(".dropdown").classes()).toContain("is-open");

    wrapper
      .get("button.outside")
      .element.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
    await nextTick();
    expect(wrapper.get(".dropdown").classes()).not.toContain("is-open");
  });

  it("closes when an item is clicked", async () => {
    const wrapper = mountDropdown();
    await wrapper.get("[aria-haspopup]").trigger("click");
    expect(wrapper.emitted("update:open")?.at(-1)).toEqual([true]);

    const item = wrapper
      .findAll(".dropdown__item")
      .find((entry) => entry.text() === "Mark all read");
    await item!.trigger("click");
    expect(wrapper.emitted("update:open")?.at(-1)).toEqual([false]);
    expect(wrapper.get(".dropdown").classes()).not.toContain("is-open");
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const wrapper = mountDropdown();
    const trigger = wrapper.get("[aria-haspopup]");
    (trigger.element as HTMLElement).focus();
    await trigger.trigger("click");

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await nextTick();

    expect(wrapper.get(".dropdown").classes()).not.toContain("is-open");
    expect(document.activeElement).toBe(trigger.element);
  });

  it("renders item variants (danger class, link href, separator, head)", () => {
    const wrapper = mountDropdown();
    const danger = wrapper
      .findAll(".dropdown__item")
      .find((entry) => entry.text() === "Log out");
    expect(danger!.classes()).toContain("dropdown__item--danger");
    const link = wrapper.get("a.dropdown__item");
    expect(link.attributes("href")).toBe("/settings");
    expect(wrapper.find(".dropdown__sep").exists()).toBe(true);
    expect(wrapper.find(".dropdown__head").exists()).toBe(true);
  });
});