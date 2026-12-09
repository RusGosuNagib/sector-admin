import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { Badge } from "./Badge.js";
import { Chip } from "./Chip.js";
import { Spinner } from "./Spinner.js";
import { Divider } from "./Divider.js";
import { Panel } from "./Panel.js";
import { Stat } from "./Stat.js";
import { Text } from "./Text.js";
import { Avatar } from "./Avatar.js";
import { EmptyState } from "./EmptyState.js";

describe("Badge", () => {
  it("renders .badge with variant modifier and slot content", () => {
    const wrapper = mount(Badge, {
      props: { variant: "danger" },
      slots: { default: () => "3" },
    });
    const badge = wrapper.get("span");
    expect(badge.classes()).toEqual(["badge", "badge--danger"]);
    expect(badge.text()).toBe("3");
  });

  it("defaults to the bare .badge class and forwards attrs", () => {
    const wrapper = mount(Badge, {
      attrs: { id: "count" },
      slots: { default: () => "0" },
    });
    expect(wrapper.get("span").classes()).toEqual(["badge"]);
    expect(wrapper.get("span").attributes("id")).toBe("count");
  });
});

describe("Chip", () => {
  it("maps variants to .chip--* modifiers", () => {
    const wrapper = mount(Chip, {
      props: { variant: "ok" },
      slots: { default: () => "Online" },
    });
    expect(wrapper.get("span").classes()).toEqual(["chip", "chip--ok"]);
  });

  it("renders the base .chip class by default", () => {
    const wrapper = mount(Chip, { slots: { default: () => "x" } });
    expect(wrapper.get("span").classes()).toEqual(["chip"]);
  });
});

describe("Spinner", () => {
  it("is a role=status span with an accessible label", () => {
    const wrapper = mount(Spinner);
    const spinner = wrapper.get("span");
    expect(spinner.classes()).toContain("spinner");
    expect(spinner.attributes("role")).toBe("status");
    expect(spinner.attributes("aria-label")).toBe("Loading");
  });

  it("applies size modifiers", () => {
    expect(
      mount(Spinner, { props: { size: "sm" } }).get("span").classes()
    ).toEqual(["spinner", "spinner--sm"]);
    expect(
      mount(Spinner, { props: { size: "lg" } }).get("span").classes()
    ).toEqual(["spinner", "spinner--lg"]);
  });
});

describe("Divider", () => {
  it("renders the template .rule divider", () => {
    const wrapper = mount(Divider);
    expect(wrapper.element.tagName).toBe("DIV");
    expect(wrapper.classes()).toEqual(["rule"]);
  });
});

describe("Panel", () => {
  it("renders head + body when a title is set", () => {
    const wrapper = mount(Panel, {
      props: { title: "Nodes" },
      slots: { default: () => "content" },
    });
    expect(wrapper.classes()).toEqual(["panel"]);
    expect(wrapper.get("h2.panel__title").text()).toBe("Nodes");
    expect(wrapper.get(".panel__body").text()).toBe("content");
  });

  it("omits the head when title/meta/actions are all absent", () => {
    const wrapper = mount(Panel, {
      slots: { default: () => "body only" },
    });
    expect(wrapper.find(".panel__head").exists()).toBe(false);
    expect(wrapper.get(".panel__body").text()).toBe("body only");
  });

  it("prefers actions over meta in the head", () => {
    const withMeta = mount(Panel, {
      props: { title: "T", meta: "m" },
      slots: { default: () => "x" },
    });
    expect(withMeta.get(".panel__head .mono.dim").text()).toBe("m");

    const withActions = mount(Panel, {
      props: { title: "T", meta: "m", actions: "A" },
      slots: { default: () => "x" },
    });
    expect(withActions.find(".panel__head .mono.dim").exists()).toBe(false);
    expect(withActions.get(".panel__head").text()).toContain("A");
  });

  it("noBody renders children directly under .panel", () => {
    const wrapper = mount(Panel, {
      props: { title: "T", noBody: true },
      slots: { default: () => "flat" },
    });
    expect(wrapper.find(".panel__body").exists()).toBe(false);
    expect(wrapper.text()).toContain("flat");
  });
});

describe("Stat", () => {
  it("renders label/value with an icon", () => {
    const wrapper = mount(Stat, {
      props: { label: "Credits", value: "1 204", icon: "chart" },
    });
    expect(wrapper.element.tagName).toBe("ARTICLE");
    expect(wrapper.classes()).toContain("stat");
    expect(wrapper.get(".stat__label").text()).toBe("Credits");
    expect(wrapper.get(".stat__value").text()).toBe("1 204");
    expect(wrapper.find(".stat__icon svg").exists()).toBe(true);
  });

  it("renders a directional delta with icon and compare label", () => {
    const wrapper = mount(Stat, {
      props: {
        label: "L",
        value: "V",
        delta: { direction: "up", text: "+12%", compare: "VS LAST CYCLE" },
      },
    });
    const delta = wrapper.get(".stat__delta");
    expect(delta.classes()).toContain("up");
    expect(delta.find("span.ico svg").exists()).toBe(true);
    expect(delta.find(".stat__cmp").text()).toBe("VS LAST CYCLE");
    expect(delta.text()).toContain("+12%");
  });

  it("flat deltas get no icon or direction class", () => {
    const wrapper = mount(Stat, {
      props: {
        label: "L",
        value: "V",
        delta: { direction: "flat", text: "0%" },
      },
    });
    const delta = wrapper.get(".stat__delta");
    expect(delta.classes()).toEqual(["stat__delta"]);
    expect(delta.find("span.ico").exists()).toBe(false);
  });

  it("supports solid variant and slots", () => {
    const wrapper = mount(Stat, {
      props: { solid: true },
      slots: {
        label: () => "Slots",
        value: () => "42",
      },
    });
    expect(wrapper.classes()).toContain("stat--solid");
    expect(wrapper.get(".stat__value").text()).toBe("42");
  });
});

describe("Text", () => {
  it("defaults to <p> with no extra classes", () => {
    const wrapper = mount(Text, { slots: { default: () => "hi" } });
    expect(wrapper.element.tagName).toBe("P");
    expect(wrapper.classes()).toEqual([]);
  });

  it("composes `as`, tone, size and utility classes", () => {
    const wrapper = mount(Text, {
      props: { as: "span", tone: "muted", size: 12, mono: true },
      slots: { default: () => "x" },
    });
    expect(wrapper.element.tagName).toBe("SPAN");
    expect(wrapper.classes()).toEqual(["muted", "fs-12", "mono"]);
  });

  it("eyebrow/strong/nowrap map to template utilities", () => {
    const wrapper = mount(Text, {
      props: { eyebrow: true, strong: true, nowrap: true },
      slots: { default: () => "x" },
    });
    expect(wrapper.classes()).toEqual(["eyebrow", "strong", "nowrap"]);
  });
});

describe("Avatar", () => {
  it("derives up to two initials from name", () => {
    const wrapper = mount(Avatar, { props: { name: "Viktor Kain" } });
    expect(wrapper.classes()).toContain("avatar");
    expect(wrapper.text()).toBe("VK");
  });

  it("initials prop wins over name and children", () => {
    const wrapper = mount(Avatar, {
      props: { initials: "KV", name: "Other Name" },
      slots: { default: () => "fallback" },
    });
    expect(wrapper.text()).toBe("KV");
  });

  it("applies size and round modifiers", () => {
    const wrapper = mount(Avatar, {
      props: { initials: "KV", size: "lg", round: true },
    });
    expect(wrapper.classes()).toEqual(["avatar", "avatar--lg", "avatar--round"]);
  });

  it("falls back to slot content", () => {
    const wrapper = mount(Avatar, { slots: { default: () => "??" } });
    expect(wrapper.text()).toBe("??");
  });
});

describe("EmptyState", () => {
  it("renders icon, title and description", () => {
    const wrapper = mount(EmptyState, {
      props: {
        icon: "box",
        title: "Nothing here",
        description: "Try different filters.",
      },
    });
    expect(wrapper.classes()).toContain("empty-state");
    expect(wrapper.find(".ico svg").exists()).toBe(true);
    expect(wrapper.get("strong").text()).toBe("Nothing here");
    expect(wrapper.get("p").text()).toBe("Try different filters.");
  });

  it("dashed variant and default-slot action", () => {
    const wrapper = mount(EmptyState, {
      props: { dashed: true },
      slots: { default: () => "action" },
    });
    expect(wrapper.classes()).toContain("dashed-box");
    expect(wrapper.text()).toContain("action");
  });
});