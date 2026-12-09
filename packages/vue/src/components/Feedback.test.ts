import { describe, expect, it, vi } from "vitest";
import { h } from "vue";
import { mount } from "@vue/test-utils";
import { Alert } from "./Alert.js";
import { Skeleton } from "./Skeleton.js";
import { Progress } from "./Progress.js";
import { CircularProgress } from "./CircularProgress.js";
import { Tooltip } from "./Tooltip.js";
import { IconButton } from "./IconButton.js";

describe("Alert", () => {
  it("renders the base .alert with a tone icon", () => {
    const wrapper = mount(Alert, {
      props: { title: "Heads up" },
      slots: { default: () => "Details." },
    });
    expect(wrapper.classes()).toEqual(["alert"]);
    expect(wrapper.get("strong").text()).toBe("Heads up");
    expect(wrapper.find(".ico svg").exists()).toBe(true);
  });

  it("maps tones to modifier classes", () => {
    const wrapper = mount(Alert, { props: { tone: "danger" } });
    expect(wrapper.classes()).toEqual(["alert", "alert--danger"]);
  });

  it("dismissible shows the close button and emits dismiss", async () => {
    const onDismiss = vi.fn();
    const wrapper = mount(Alert, {
      props: { dismissible: true },
      attrs: { onDismiss },
    });
    const close = wrapper.get("button.alert__close");
    expect(close.attributes("aria-label")).toBe("Dismiss");
    await close.trigger("click");
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("icon prop overrides the tone default icon", () => {
    const wrapper = mount(Alert, { props: { icon: "zap" } });
    expect(wrapper.find(".ico svg").exists()).toBe(true);
  });
});

describe("Skeleton", () => {
  it("renders a hidden .skeleton bar with --v width", () => {
    const wrapper = mount(Skeleton, { props: { width: 50 } });
    const bar = wrapper.get("div");
    expect(bar.classes()).toEqual(["skeleton"]);
    expect(bar.attributes("aria-hidden")).toBe("true");
    expect(bar.element.style.getPropertyValue("--v")).toBe("50");
  });

  it("clamps width and applies explicit px height", () => {
    const wrapper = mount(Skeleton, { props: { width: 250, height: 8 } });
    const bar = wrapper.get("div");
    expect(bar.element.style.getPropertyValue("--v")).toBe("100");
    expect(bar.element.style.height).toBe("8px");
  });

  it("omits height when not set", () => {
    const wrapper = mount(Skeleton);
    expect(wrapper.get("div").element.style.height).toBe("");
  });
});

describe("Progress", () => {
  it("renders a .meter progressbar with clamped value", () => {
    const wrapper = mount(Progress, { props: { value: 40 } });
    const meter = wrapper.get("div");
    expect(meter.classes()).toEqual(["meter"]);
    expect(meter.attributes("role")).toBe("progressbar");
    expect(meter.attributes("aria-valuemin")).toBe("0");
    expect(meter.attributes("aria-valuemax")).toBe("100");
    expect(meter.attributes("aria-valuenow")).toBe("40");
    expect(
      (meter.get("i.meter__fill").element as HTMLElement).style.getPropertyValue("--v")
    ).toBe("40");
  });

  it("clamps out-of-range values", () => {
    const wrapper = mount(Progress, { props: { value: 150 } });
    expect(wrapper.get("div").attributes("aria-valuenow")).toBe("100");
    expect(wrapper.get("i").element.style.getPropertyValue("--v")).toBe("100");
  });
});

describe("CircularProgress", () => {
  it("renders a .ring progressbar defaulting the label to {value}%", () => {
    const wrapper = mount(CircularProgress, { props: { value: 66 } });
    const ring = wrapper.get("div");
    expect(ring.classes()).toEqual(["ring"]);
    expect(ring.attributes("role")).toBe("progressbar");
    expect(ring.attributes("aria-valuenow")).toBe("66");
    expect(ring.element.style.getPropertyValue("--v")).toBe("66");
    expect(ring.get(".ring__inner strong").text()).toBe("66%");
    expect(ring.find("small").exists()).toBe(false);
  });

  it("applies tone, large and size modifiers", () => {
    const wrapper = mount(CircularProgress, {
      props: { value: 30, tone: "ok", large: true, size: 80 },
    });
    const ring = wrapper.get("div");
    expect(ring.classes()).toEqual(["ring", "ring--ok", "ring--lg"]);
    expect(ring.element.style.getPropertyValue("--size")).toBe("80");
  });

  it("valueLabel/label slots win over props and render the caption", () => {
    const wrapper = mount(CircularProgress, {
      props: { value: 10, valueLabel: "prop", label: "prop label" },
      slots: {
        valueLabel: () => "slot value",
        label: () => "slot label",
      },
    });
    const ring = wrapper.get("div");
    expect(ring.get("strong").text()).toBe("slot value");
    expect(ring.get("small").text()).toBe("slot label");
  });
});

describe("Tooltip", () => {
  it("clones an element child and merges data-tip", () => {
    const wrapper = mount(Tooltip, {
      props: { tip: "Copy ID" },
      slots: { default: () => [h("button", { type: "button" }, "X")] },
    });
    const button = wrapper.get("button");
    expect(button.attributes("data-tip")).toBe("Copy ID");
    expect(button.attributes("type")).toBe("button");
    expect(button.text()).toBe("X");
  });

  it("data-tip falls through to a component child's root element", () => {
    const wrapper = mount(Tooltip, {
      props: { tip: "Close" },
      slots: {
        default: () => [h(IconButton, { icon: "close", label: "Close" })],
      },
    });
    const button = wrapper.get("button.icon-btn");
    expect(button.attributes("data-tip")).toBe("Close");
    expect(button.attributes("aria-label")).toBe("Close");
  });

  it("keeps extra siblings after the cloned first child", () => {
    const wrapper = mount(Tooltip, {
      props: { tip: "t" },
      slots: {
        default: () => [h("span", { class: "a" }), h("span", { class: "b" })],
      },
    });
    expect(wrapper.findAll("span")).toHaveLength(2);
    expect(wrapper.get("span.a").attributes("data-tip")).toBe("t");
    expect(wrapper.get("span.b").attributes("data-tip")).toBeUndefined();
  });

  it("renders nothing without children", () => {
    const wrapper = mount(Tooltip, { props: { tip: "t" } });
    expect(wrapper.element.childNodes).toHaveLength(0);
  });
});