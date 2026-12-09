import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { Button } from "./Button.js";
import { Icon } from "./Icon.js";

describe("Button", () => {
  it("renders the base .btn class with default variant/size", () => {
    const wrapper = mount(Button, { slots: { default: () => "Execute" } });
    const button = wrapper.get("button");
    expect(button.classes()).toEqual(["btn"]);
    expect(button.attributes("type")).toBe("button");
    expect(button.text()).toBe("Execute");
  });

  it("maps variants and sizes to template modifier classes", async () => {
    const wrapper = mount(Button, {
      props: { variant: "primary", size: "sm" },
      slots: { default: () => "A" },
    });
    expect(wrapper.get("button").classes()).toEqual(["btn", "btn--primary", "btn--sm"]);

    await wrapper.setProps({ variant: "ghost", size: "lg", block: true });
    expect(wrapper.get("button").classes()).toEqual([
      "btn",
      "btn--ghost",
      "btn--lg",
      "btn--block",
    ]);
  });

  it("loading adds .btn--loading, disables the button and marks aria-busy", () => {
    const wrapper = mount(Button, {
      props: { loading: true },
      slots: { default: () => "Run sync" },
    });
    const button = wrapper.get("button");
    expect(button.classes()).toContain("btn--loading");
    expect((button.element as HTMLButtonElement).disabled).toBe(true);
    expect(button.attributes("aria-busy")).toBe("true");
  });

  it("renders leading and trailing icons as .ico spans", () => {
    const wrapper = mount(Button, {
      props: { icon: "zap", iconRight: "external" },
      slots: { default: () => "Go" },
    });
    const icons = wrapper.findAll(".ico");
    expect(icons).toHaveLength(2);
    expect(wrapper.get("button").text()).toBe("Go");
  });

  it("forwards @click to the native button (attrs fallthrough)", async () => {
    const onClick = vi.fn();
    const wrapper = mount(Button, {
      attrs: { onClick },
      slots: { default: () => "Fire" },
    });
    await wrapper.get("button").trigger("click");
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("Icon", () => {
  it("renders the hydrated template DOM: span.ico > svg", () => {
    const wrapper = mount(Icon, { props: { name: "check" } });
    const span = wrapper.get("span.ico");
    const svg = span.get("svg");
    expect(svg.attributes("viewBox")).toBe("0 0 24 24");
    expect(svg.attributes("stroke-width")).toBe("1.7");
    expect(svg.attributes("aria-hidden")).toBe("true");
    expect(svg.element.querySelectorAll("path").length).toBeGreaterThan(0);
  });

  it("applies an explicit box size", () => {
    const wrapper = mount(Icon, { props: { name: "check", size: 20 } });
    expect(wrapper.get("span.ico").attributes("style")).toContain("width: 20px");
  });
});
