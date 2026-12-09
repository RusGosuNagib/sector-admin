import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import Input from "./Input.svelte";
import Textarea from "./Textarea.svelte";
import Checkbox from "./Checkbox.svelte";
import Radio from "./Radio.svelte";
import RadioCard from "./RadioCard.svelte";
import Switch from "./Switch.svelte";
import SwitchRow from "./SwitchRow.svelte";
import FormField from "./FormField.svelte";
import InputGroup from "./InputGroup.svelte";
import SelectHarness from "./__SelectHarness.svelte";
import { textSnippet } from "../testUtils.js";

describe("Input", () => {
  it("renders .input and supports bind:value", async () => {
    const user = userEvent.setup();
    const { container } = render(Input, { props: { value: "ghost" } });
    const input = container.querySelector("input.input") as HTMLInputElement;
    expect(input).not.toBeNull();
    expect(input.value).toBe("ghost");

    await user.clear(input);
    await user.type(input, "runner");
    expect(input.value).toBe("runner");
  });

  it("falls through extra attributes to the native input", () => {
    const { container } = render(Input, {
      props: { placeholder: "callsign", disabled: true },
    });
    const input = container.querySelector("input") as HTMLInputElement;
    expect(input.getAttribute("placeholder")).toBe("callsign");
    expect(input.disabled).toBe(true);
  });
});

describe("Textarea", () => {
  it("renders .textarea with rows and supports bind:value", async () => {
    const user = userEvent.setup();
    const { container } = render(Textarea, {
      props: { value: "note", rows: 3 },
    });
    const el = container.querySelector("textarea.textarea") as HTMLTextAreaElement;
    expect(el).not.toBeNull();
    expect(el.value).toBe("note");
    expect(el.rows).toBe(3);

    await user.clear(el);
    await user.type(el, "edited");
    expect(el.value).toBe("edited");
  });
});

describe("Select", () => {
  it("renders .select inside .select-wrap and supports two-way bind:value", async () => {
    const user = userEvent.setup();
    const { container } = render(SelectHarness);
    const wrap = container.querySelector(".select-wrap") as HTMLElement;
    expect(wrap).not.toBeNull();
    const select = wrap.querySelector("select.select") as HTMLSelectElement;
    expect(select).not.toBeNull();
    // initial value flows prop -> DOM
    expect(select.value).toBe("b");
    expect(screen.getByTestId("value").textContent).toBe("b");

    // user interaction flows DOM -> prop (two-way)
    await user.selectOptions(select, "a");
    expect(select.value).toBe("a");
    expect(screen.getByTestId("value").textContent).toBe("a");
  });
});

describe("Checkbox", () => {
  it("renders the template structure (label.check > input + .check__box + text)", () => {
    const { container } = render(Checkbox, {
      props: { children: textSnippet("Telemetry grid") },
    });
    const label = container.querySelector("label.check") as HTMLLabelElement;
    expect(label).not.toBeNull();
    const input = label.querySelector('input[type="checkbox"]')!;
    expect((input.nextElementSibling as HTMLElement).className).toBe("check__box");
    expect(label.textContent).toContain("Telemetry grid");
  });

  it("links the label to the input via an auto-generated id", () => {
    const { container } = render(Checkbox);
    const label = container.querySelector("label") as HTMLLabelElement;
    const input = container.querySelector("input") as HTMLInputElement;
    expect(label.getAttribute("for")).toBe(input.getAttribute("id"));
    expect(input.getAttribute("id")).toBeTruthy();
  });

  it("uncontrolled: toggles on click", async () => {
    const user = userEvent.setup();
    const { container } = render(Checkbox);
    const input = container.querySelector("input") as HTMLInputElement;

    expect(input.checked).toBe(false);
    await user.click(input);
    expect(input.checked).toBe(true);
    await user.click(input);
    expect(input.checked).toBe(false);
  });

  it("controlled: the prop drives the DOM on rerender", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(Checkbox, {
      props: { checked: true },
    });
    const input = container.querySelector("input") as HTMLInputElement;
    expect(input.checked).toBe(true);

    await user.click(input); // internal state flips, DOM follows
    expect(input.checked).toBe(false);

    await rerender({ checked: true }); // parent re-asserts the prop
    expect(input.checked).toBe(true);
  });

  it("forwards native attrs (name, value, disabled) to the input, class to the label", () => {
    const { container } = render(Checkbox, {
      props: { name: "alerts", value: "on", disabled: true, class: "extra" },
    });
    const input = container.querySelector("input") as HTMLInputElement;
    const label = container.querySelector("label") as HTMLLabelElement;
    expect(input.getAttribute("name")).toBe("alerts");
    expect(input.getAttribute("value")).toBe("on");
    expect(input.disabled).toBe(true);
    expect(label.className).toBe("check extra");
  });
});

describe("Radio", () => {
  it("renders label.radio > input + .radio__box and toggles", async () => {
    const user = userEvent.setup();
    const { container } = render(Radio, {
      props: { name: "tier", children: textSnippet("Clearance C") },
    });
    const label = container.querySelector("label.radio") as HTMLLabelElement;
    const input = label.querySelector("input") as HTMLInputElement;
    expect((input.nextElementSibling as HTMLElement).className).toBe("radio__box");
    expect(label.textContent).toContain("Clearance C");

    await user.click(input);
    expect(input.checked).toBe(true);
  });
});

describe("RadioCard", () => {
  it("renders .radio-card with strong title and small description", () => {
    const { container } = render(RadioCard, {
      props: {
        name: "tier",
        value: "c",
        title: "Clearance C",
        description: "Full access",
      },
    });
    const label = container.querySelector("label.radio-card") as HTMLLabelElement;
    expect(label.querySelector("strong")!.textContent).toBe("Clearance C");
    expect(label.querySelector("small")!.textContent).toBe("Full access");
    const input = label.querySelector("input")!;
    expect(input.getAttribute("name")).toBe("tier");
    expect(input.getAttribute("value")).toBe("c");
  });

  it("omits <small> when there is no description", () => {
    const { container } = render(RadioCard, {
      props: { name: "tier", value: "c", title: "Clearance C" },
    });
    expect(container.querySelector("small")).toBeNull();
  });
});

describe("Switch", () => {
  it("renders .switch > input + .switch__track with the accessible name", () => {
    const { container } = render(Switch, { props: { label: "Alerts" } });
    const wrapper = container.querySelector("span.switch") as HTMLElement;
    const input = wrapper.querySelector("input")!;
    expect(input.getAttribute("aria-label")).toBe("Alerts");
    expect(input.getAttribute("role")).toBe("switch");
    expect((input.nextElementSibling as HTMLElement).className).toBe("switch__track");
  });

  it("toggles uncontrolled on click", async () => {
    const user = userEvent.setup();
    const { container } = render(Switch);
    const input = container.querySelector("input") as HTMLInputElement;
    await user.click(input);
    expect(input.checked).toBe(true);
  });
});

describe("SwitchRow", () => {
  it("renders .switch-row with text block and toggle", () => {
    const { container } = render(SwitchRow, {
      props: { title: "Scanlines", description: "CRT overlay", id: "rowScan" },
    });
    const label = container.querySelector("label.switch-row") as HTMLLabelElement;
    expect(label.getAttribute("for")).toBe("rowScan");
    expect(label.querySelector(".switch-row__text strong")!.textContent).toBe(
      "Scanlines"
    );
    expect(label.querySelector(".switch-row__text small")!.textContent).toBe(
      "CRT overlay"
    );
    expect(label.querySelector("input")!.getAttribute("id")).toBe("rowScan");
    expect(label.querySelector("span.switch")).not.toBeNull();
  });

  it("disabled reaches the input and toggling works when enabled", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(SwitchRow, {
      props: { title: "X", disabled: true },
    });
    const input = container.querySelector("input") as HTMLInputElement;
    expect(input.disabled).toBe(true);

    await rerender({ disabled: false });
    await user.click(input);
    expect(input.checked).toBe(true);
  });
});

describe("FormField", () => {
  it("renders label, control, hint and error in template order", () => {
    const { container } = render(FormField, {
      props: {
        label: "CALLSIGN",
        htmlFor: "fCall",
        required: true,
        hint: "Unique handle.",
        error: "Required",
      },
    });
    const field = container.querySelector(".field") as HTMLElement;
    expect((field.children[0] as HTMLElement).className).toBe("field__label");
    expect(field.querySelector("label.field__label")!.getAttribute("for")).toBe(
      "fCall"
    );
    expect(field.querySelector(".req")!.textContent).toBe("*");
    expect(field.querySelector(".field__hint")!.textContent).toBe("Unique handle.");
    expect(field.querySelector(".field__error")!.textContent).toBe("Required");
  });

  it("invalid adds .is-invalid", () => {
    const { container } = render(FormField, {
      props: { label: "X", invalid: true, error: "bad" },
    });
    expect((container.querySelector(".field") as HTMLElement).className).toContain(
      "is-invalid"
    );
  });

  it("renders <p class=field__label> when no htmlFor (group label pattern)", () => {
    const { container } = render(FormField, { props: { label: "CLEARANCE TIER" } });
    const label = container.querySelector(".field > p.field__label") as HTMLElement;
    expect(label).not.toBeNull();
    expect(label.textContent).toContain("CLEARANCE TIER");
  });

  it("renders snippet content for label and hint", () => {
    const { container } = render(FormField, {
      props: { label: textSnippet("SNIPPED"), hint: textSnippet("hint snippet") },
    });
    expect(container.querySelector(".field__label")!.textContent).toContain(
      "SNIPPED"
    );
    expect(container.querySelector(".field__hint")!.textContent).toBe("hint snippet");
  });
});

describe("InputGroup", () => {
  it("renders .input-group with a leading addon and children", () => {
    const { container } = render(InputGroup, {
      props: { addon: "$", children: textSnippet("credits") },
    });
    const group = container.querySelector(".input-group") as HTMLElement;
    expect(group).not.toBeNull();
    expect(group.querySelector(".input-group__addon")!.textContent).toBe("$");
    expect(group.textContent).toContain("credits");
  });
});