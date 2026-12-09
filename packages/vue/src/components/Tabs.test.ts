import { describe, expect, it } from "vitest";
import { h } from "vue";
import { mount } from "@vue/test-utils";
import { Tabs, TabsPanel } from "./Tabs.js";

const items = [
  { value: "overview", label: "OVERVIEW" },
  { value: "specs", label: "SPECS" },
  { value: "logs", label: "LOGS", disabled: true },
];

function mountTabs(props: { modelValue?: string } = {}) {
  return mount(Tabs, {
    props: { items, ...props },
    attachTo: document.body,
    slots: {
      default: () => [
        h(TabsPanel, { value: "overview" }, () => "Overview panel"),
        h(TabsPanel, { value: "specs" }, () => "Specs panel"),
        h(TabsPanel, { value: "logs" }, () => "Logs panel"),
      ],
    },
  });
}

function tabs(wrapper: ReturnType<typeof mountTabs>) {
  return wrapper.findAll("button[role='tab']");
}

describe("Tabs", () => {
  it("renders a tablist with role=tab buttons and template classes", () => {
    const wrapper = mountTabs();
    const tablist = wrapper.get("[role='tablist']");
    expect(tablist.classes()).toContain("tabs");
    const all = tabs(wrapper);
    expect(all).toHaveLength(3);
    expect(all[0]!.classes()).toEqual(["tab", "is-active"]);
    expect(all[0]!.attributes("aria-selected")).toBe("true");
    expect(all[1]!.attributes("aria-selected")).toBe("false");
    expect((all[2]!.element as HTMLButtonElement).disabled).toBe(true);
  });

  it("shows the first panel and hides the others (uncontrolled default)", () => {
    const wrapper = mountTabs();
    expect(wrapper.text()).toContain("Overview panel");
    const panels = wrapper.findAll(".tab-panel");
    expect(panels).toHaveLength(3);
    expect((panels[1]!.element as HTMLElement).hidden).toBe(true);
    expect((panels[2]!.element as HTMLElement).hidden).toBe(true);
  });

  it("switches active tab and panel on click (uncontrolled)", async () => {
    const wrapper = mountTabs();
    await tabs(wrapper)[1]!.trigger("click");

    expect(tabs(wrapper)[1]!.classes()).toContain("is-active");
    const panels = wrapper.findAll(".tab-panel");
    expect((panels[0]!.element as HTMLElement).hidden).toBe(true);
    expect((panels[1]!.element as HTMLElement).hidden).toBe(false);
  });

  it("respects the controlled value and reports changes", async () => {
    const wrapper = mountTabs({ modelValue: "specs" });

    expect(tabs(wrapper)[1]!.classes()).toContain("is-active");
    expect(
      (wrapper.findAll(".tab-panel")[0]!.element as HTMLElement).hidden
    ).toBe(true);

    await tabs(wrapper)[0]!.trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["overview"]);
    // Still controlled: nothing changed without a parent update.
    expect(tabs(wrapper)[1]!.classes()).toContain("is-active");

    await wrapper.setProps({ modelValue: "overview" });
    expect(tabs(wrapper)[0]!.classes()).toContain("is-active");
  });

  it("navigates with arrow keys (skipping disabled tabs)", async () => {
    const wrapper = mountTabs();
    (tabs(wrapper)[0]!.element as HTMLElement).focus();
    await tabs(wrapper)[0]!.trigger("keydown", { key: "ArrowRight" });

    expect(tabs(wrapper)[1]!.classes()).toContain("is-active");
    expect(document.activeElement).toBe(tabs(wrapper)[1]!.element);
  });

  it("wires aria-controls/labelledby between tabs and panels", () => {
    const wrapper = mountTabs();
    const overviewTab = tabs(wrapper)[0]!;
    const panel = wrapper.findAll(".tab-panel")[0]!;
    expect(overviewTab.attributes("aria-controls")).toBe(
      panel.attributes("id")
    );
    expect(panel.attributes("aria-labelledby")).toBe(
      overviewTab.attributes("id")
    );
    expect(panel.attributes("role")).toBe("tabpanel");
  });
});