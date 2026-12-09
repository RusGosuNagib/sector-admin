import { describe, expect, it } from "vitest";
import { render } from "@testing-library/svelte";
import Badge from "./Badge.svelte";
import Chip from "./Chip.svelte";
import Spinner from "./Spinner.svelte";
import Divider from "./Divider.svelte";
import Panel from "./Panel.svelte";
import Stat from "./Stat.svelte";
import Text from "./Text.svelte";
import Avatar from "./Avatar.svelte";
import EmptyState from "./EmptyState.svelte";
import { textSnippet } from "../testUtils.js";

describe("Badge", () => {
  it("renders .badge with variant modifier and content", () => {
    const { container } = render(Badge, {
      props: { variant: "danger", children: textSnippet("3") },
    });
    const badge = container.querySelector("span") as HTMLElement;
    expect(badge.className).toBe("badge badge--danger");
    expect(badge.textContent).toBe("3");
  });

  it("defaults to the bare .badge class and forwards attrs", () => {
    const { container } = render(Badge, {
      props: { id: "count", children: textSnippet("0") },
    });
    const badge = container.querySelector("span") as HTMLElement;
    expect(badge.className).toBe("badge");
    expect(badge.id).toBe("count");
  });
});

describe("Chip", () => {
  it("maps variants to .chip--* modifiers", () => {
    const { container } = render(Chip, {
      props: { variant: "ok", children: textSnippet("Online") },
    });
    expect(
      (container.querySelector("span") as HTMLElement).className
    ).toBe("chip chip--ok");
  });

  it("renders the base .chip class by default", () => {
    const { container } = render(Chip, {
      props: { children: textSnippet("x") },
    });
    expect(
      (container.querySelector("span") as HTMLElement).className
    ).toBe("chip");
  });
});

describe("Spinner", () => {
  it("is a role=status span with an accessible label", () => {
    const { container } = render(Spinner);
    const spinner = container.querySelector("span") as HTMLElement;
    expect(spinner.className).toContain("spinner");
    expect(spinner.getAttribute("role")).toBe("status");
    expect(spinner.getAttribute("aria-label")).toBe("Loading");
  });

  it("applies size modifiers", () => {
    const { container: sm } = render(Spinner, { props: { size: "sm" } });
    expect((sm.querySelector("span") as HTMLElement).className).toBe(
      "spinner spinner--sm"
    );
    const { container: lg } = render(Spinner, { props: { size: "lg" } });
    expect((lg.querySelector("span") as HTMLElement).className).toBe(
      "spinner spinner--lg"
    );
  });
});

describe("Divider", () => {
  it("renders the template .rule divider", () => {
    const { container } = render(Divider);
    const div = container.querySelector("div") as HTMLElement;
    expect(div).not.toBeNull();
    expect(div.className).toBe("rule");
  });
});

describe("Panel", () => {
  it("renders head + body when a title is set", () => {
    const { container } = render(Panel, {
      props: { title: "Nodes", children: textSnippet("content") },
    });
    const panel = container.querySelector("article") as HTMLElement;
    expect(panel.className).toBe("panel");
    expect(
      (panel.querySelector("h2.panel__title") as HTMLElement).textContent
    ).toBe("Nodes");
    expect(
      (panel.querySelector(".panel__body") as HTMLElement).textContent
    ).toContain("content");
  });

  it("omits the head when title/meta/actions are all absent", () => {
    const { container } = render(Panel, {
      props: { children: textSnippet("body only") },
    });
    expect(container.querySelector(".panel__head")).toBeNull();
    expect(
      (container.querySelector(".panel__body") as HTMLElement).textContent
    ).toContain("body only");
  });

  it("prefers actions over meta in the head", () => {
    const { container: withMeta } = render(Panel, {
      props: { title: "T", meta: "m", children: textSnippet("x") },
    });
    expect(
      (withMeta.querySelector(".panel__head .mono.dim") as HTMLElement)
        .textContent
    ).toBe("m");

    const { container: withActions } = render(Panel, {
      props: { title: "T", meta: "m", actions: "A", children: textSnippet("x") },
    });
    expect(withActions.querySelector(".panel__head .mono.dim")).toBeNull();
    expect(
      (withActions.querySelector(".panel__head") as HTMLElement).textContent
    ).toContain("A");
  });

  it("noBody renders children directly under .panel", () => {
    const { container } = render(Panel, {
      props: { title: "T", noBody: true, children: textSnippet("flat") },
    });
    expect(container.querySelector(".panel__body")).toBeNull();
    expect(
      (container.querySelector("article") as HTMLElement).textContent
    ).toContain("flat");
  });
});

describe("Stat", () => {
  it("renders label/value with an icon", () => {
    const { container } = render(Stat, {
      props: { label: "Credits", value: "1 204", icon: "chart" },
    });
    const stat = container.querySelector("article") as HTMLElement;
    expect(stat.className).toContain("stat");
    expect((stat.querySelector(".stat__label") as HTMLElement).textContent).toBe(
      "Credits"
    );
    expect((stat.querySelector(".stat__value") as HTMLElement).textContent).toBe(
      "1 204"
    );
    expect(stat.querySelector(".stat__icon svg")).not.toBeNull();
  });

  it("renders a directional delta with icon and compare label", () => {
    const { container } = render(Stat, {
      props: {
        label: "L",
        value: "V",
        delta: { direction: "up", text: "+12%", compare: "VS LAST CYCLE" },
      },
    });
    const delta = container.querySelector(".stat__delta") as HTMLElement;
    expect(delta.className).toContain("up");
    expect(delta.querySelector("span.ico svg")).not.toBeNull();
    expect(
      (delta.querySelector(".stat__cmp") as HTMLElement).textContent
    ).toBe("VS LAST CYCLE");
    expect(delta.textContent).toContain("+12%");
  });

  it("flat deltas get no icon or direction class", () => {
    const { container } = render(Stat, {
      props: {
        label: "L",
        value: "V",
        delta: { direction: "flat", text: "0%" },
      },
    });
    const delta = container.querySelector(".stat__delta") as HTMLElement;
    expect(delta.className).toBe("stat__delta");
    expect(delta.querySelector("span.ico")).toBeNull();
  });

  it("supports solid variant and snippet content", () => {
    const { container } = render(Stat, {
      props: {
        solid: true,
        label: textSnippet("Slots"),
        value: textSnippet("42"),
      },
    });
    expect(
      (container.querySelector("article") as HTMLElement).className
    ).toContain("stat--solid");
    expect(
      (container.querySelector(".stat__value") as HTMLElement).textContent
    ).toBe("42");
  });
});

describe("Text", () => {
  it("defaults to <p> with no extra classes", () => {
    const { container } = render(Text, {
      props: { children: textSnippet("hi") },
    });
    const p = container.querySelector("p") as HTMLElement;
    expect(p).not.toBeNull();
    expect(p.className).toBe("");
  });

  it("composes `as`, tone, size and utility classes", () => {
    const { container } = render(Text, {
      props: {
        as: "span",
        tone: "muted",
        size: 12,
        mono: true,
        children: textSnippet("x"),
      },
    });
    const span = container.querySelector("span") as HTMLElement;
    expect(span.tagName).toBe("SPAN");
    expect(span.className).toBe("muted fs-12 mono");
  });

  it("eyebrow/strong/nowrap map to template utilities", () => {
    const { container } = render(Text, {
      props: {
        eyebrow: true,
        strong: true,
        nowrap: true,
        children: textSnippet("x"),
      },
    });
    expect((container.querySelector("p") as HTMLElement).className).toBe(
      "eyebrow strong nowrap"
    );
  });
});

describe("Avatar", () => {
  it("derives up to two initials from name", () => {
    const { container } = render(Avatar, { props: { name: "Viktor Kain" } });
    const avatar = container.querySelector("span") as HTMLElement;
    expect(avatar.className).toContain("avatar");
    expect(avatar.textContent).toBe("VK");
  });

  it("initials prop wins over name and children", () => {
    const { container } = render(Avatar, {
      props: {
        initials: "KV",
        name: "Other Name",
        children: textSnippet("fallback"),
      },
    });
    expect((container.querySelector("span") as HTMLElement).textContent).toBe(
      "KV"
    );
  });

  it("applies size and round modifiers", () => {
    const { container } = render(Avatar, {
      props: { initials: "KV", size: "lg", round: true },
    });
    expect((container.querySelector("span") as HTMLElement).className).toBe(
      "avatar avatar--lg avatar--round"
    );
  });

  it("falls back to snippet content", () => {
    const { container } = render(Avatar, {
      props: { children: textSnippet("??") },
    });
    expect((container.querySelector("span") as HTMLElement).textContent).toBe(
      "??"
    );
  });
});

describe("EmptyState", () => {
  it("renders icon, title and description", () => {
    const { container } = render(EmptyState, {
      props: {
        icon: "box",
        title: "Nothing here",
        description: "Try different filters.",
      },
    });
    const root = container.querySelector("div") as HTMLElement;
    expect(root.className).toContain("empty-state");
    expect(root.querySelector(".ico svg")).not.toBeNull();
    expect((root.querySelector("strong") as HTMLElement).textContent).toBe(
      "Nothing here"
    );
    expect((root.querySelector("p") as HTMLElement).textContent).toBe(
      "Try different filters."
    );
  });

  it("dashed variant and snippet action", () => {
    const { container } = render(EmptyState, {
      props: { dashed: true, children: textSnippet("action") },
    });
    const root = container.querySelector("div") as HTMLElement;
    expect(root.className).toContain("dashed-box");
    expect(root.textContent).toContain("action");
  });
});