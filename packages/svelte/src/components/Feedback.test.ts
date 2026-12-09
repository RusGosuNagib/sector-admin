import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import Alert from "./Alert.svelte";
import Skeleton from "./Skeleton.svelte";
import Progress from "./Progress.svelte";
import CircularProgress from "./CircularProgress.svelte";
import Tooltip from "./Tooltip.svelte";
import { textSnippet } from "../testUtils.js";

describe("Alert", () => {
  it("renders the base .alert with a tone icon", () => {
    const { container } = render(Alert, {
      props: { title: "Heads up", children: textSnippet("Details.") },
    });
    const alert = container.querySelector("div") as HTMLElement;
    expect(alert.className).toBe("alert");
    expect((alert.querySelector("strong") as HTMLElement).textContent).toBe(
      "Heads up"
    );
    expect(alert.querySelector(".ico svg")).not.toBeNull();
  });

  it("maps tones to modifier classes", () => {
    const { container } = render(Alert, { props: { tone: "danger" } });
    expect((container.querySelector("div") as HTMLElement).className).toBe(
      "alert alert--danger"
    );
  });

  it("dismissible shows the close button and calls onDismiss", async () => {
    const onDismiss = vi.fn();
    const user = userEvent.setup();
    const { container } = render(Alert, {
      props: { dismissible: true, onDismiss },
    });
    const close = container.querySelector(
      "button.alert__close"
    ) as HTMLButtonElement;
    expect(close.getAttribute("aria-label")).toBe("Dismiss");
    await user.click(close);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("icon prop overrides the tone default icon", () => {
    const { container } = render(Alert, { props: { icon: "zap" } });
    expect(container.querySelector(".ico svg")).not.toBeNull();
  });
});

describe("Skeleton", () => {
  it("renders a hidden .skeleton bar with --v width", () => {
    const { container } = render(Skeleton, { props: { width: 50 } });
    const bar = container.querySelector("div") as HTMLElement;
    expect(bar.className).toBe("skeleton");
    expect(bar.getAttribute("aria-hidden")).toBe("true");
    expect(bar.style.getPropertyValue("--v")).toBe("50");
  });

  it("clamps width and applies explicit px height", () => {
    const { container } = render(Skeleton, {
      props: { width: 250, height: 8 },
    });
    const bar = container.querySelector("div") as HTMLElement;
    expect(bar.style.getPropertyValue("--v")).toBe("100");
    expect(bar.style.height).toBe("8px");
  });

  it("omits height when not set", () => {
    const { container } = render(Skeleton);
    expect(
      (container.querySelector("div") as HTMLElement).style.height
    ).toBe("");
  });
});

describe("Progress", () => {
  it("renders a .meter progressbar with clamped value", () => {
    const { container } = render(Progress, { props: { value: 40 } });
    const meter = container.querySelector("div") as HTMLElement;
    expect(meter.className).toBe("meter");
    expect(meter.getAttribute("role")).toBe("progressbar");
    expect(meter.getAttribute("aria-valuemin")).toBe("0");
    expect(meter.getAttribute("aria-valuemax")).toBe("100");
    expect(meter.getAttribute("aria-valuenow")).toBe("40");
    const fill = meter.querySelector("i.meter__fill") as HTMLElement;
    expect(fill.style.getPropertyValue("--v")).toBe("40");
  });

  it("clamps out-of-range values", () => {
    const { container } = render(Progress, { props: { value: 150 } });
    const meter = container.querySelector("div") as HTMLElement;
    expect(meter.getAttribute("aria-valuenow")).toBe("100");
    expect(
      (meter.querySelector("i") as HTMLElement).style.getPropertyValue("--v")
    ).toBe("100");
  });
});

describe("CircularProgress", () => {
  it("renders a .ring progressbar defaulting the label to {value}%", () => {
    const { container } = render(CircularProgress, { props: { value: 66 } });
    const ring = container.querySelector("div") as HTMLElement;
    expect(ring.className).toBe("ring");
    expect(ring.getAttribute("role")).toBe("progressbar");
    expect(ring.getAttribute("aria-valuenow")).toBe("66");
    expect(ring.style.getPropertyValue("--v")).toBe("66");
    expect(
      (ring.querySelector(".ring__inner strong") as HTMLElement).textContent
    ).toBe("66%");
    expect(ring.querySelector("small")).toBeNull();
  });

  it("applies tone, large and size modifiers", () => {
    const { container } = render(CircularProgress, {
      props: { value: 30, tone: "ok", large: true, size: 80 },
    });
    const ring = container.querySelector("div") as HTMLElement;
    expect(ring.className).toBe("ring ring--ok ring--lg");
    expect(ring.style.getPropertyValue("--size")).toBe("80");
  });

  it("renders snippet valueLabel and label caption", () => {
    const { container } = render(CircularProgress, {
      props: {
        value: 10,
        valueLabel: textSnippet("slot value"),
        label: textSnippet("slot label"),
      },
    });
    const ring = container.querySelector("div") as HTMLElement;
    expect(
      (ring.querySelector(".ring__inner strong") as HTMLElement).textContent
    ).toBe("slot value");
    expect(
      (ring.querySelector(".ring__inner small") as HTMLElement).textContent
    ).toBe("slot label");
  });
});

describe("Tooltip", () => {
  it("wraps the content in a data-tip element", () => {
    const { container } = render(Tooltip, {
      props: { tip: "Copy ID", children: textSnippet("X") },
    });
    const wrap = container.querySelector("span[data-tip]") as HTMLElement;
    expect(wrap).not.toBeNull();
    expect(wrap.getAttribute("data-tip")).toBe("Copy ID");
    expect(wrap.textContent).toBe("X");
  });

  it("renders nothing without children", () => {
    const { container } = render(Tooltip, { props: { tip: "t" } });
    // Svelte's mount() leaves an anchor text node and {#if} leaves a comment
    // placeholder, so childNodes can never be empty — assert on rendered
    // content instead (React parity: container.innerHTML === "").
    expect(container.querySelectorAll("*")).toHaveLength(0);
    expect(container.textContent).toBe("");
  });
});