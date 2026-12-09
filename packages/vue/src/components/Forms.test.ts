import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { Checkbox } from "./Checkbox.js";
import { FormField } from "./FormField.js";
import { Input } from "./Input.js";
import { Radio } from "./Radio.js";
import { RadioCard } from "./RadioCard.js";
import { Switch } from "./Switch.js";
import { SwitchRow } from "./SwitchRow.js";

describe("Input", () => {
  it("renders .input and supports v-model", async () => {
    const wrapper = mount(Input, { props: { modelValue: "ghost" } });
    const input = wrapper.get("input");
    expect(input.classes()).toContain("input");
    expect((input.element as HTMLInputElement).value).toBe("ghost");

    await input.setValue("runner");
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["runner"]);
  });

  it("falls through extra attributes to the native input", () => {
    const wrapper = mount(Input, {
      attrs: { placeholder: "callsign", disabled: true },
    });
    const input = wrapper.get("input");
    expect(input.attributes("placeholder")).toBe("callsign");
    expect((input.element as HTMLInputElement).disabled).toBe(true);
  });
});

describe("Checkbox", () => {
  it("renders the template structure (label.check > input + .check__box + text)", () => {
    const wrapper = mount(Checkbox, { slots: { default: () => "Telemetry grid" } });
    const label = wrapper.get("label.check");
    const input = label.get('input[type="checkbox"]');
    expect(input.element.nextElementSibling?.className).toBe("check__box");
    expect(label.text()).toContain("Telemetry grid");
  });

  it("links the label to the input via an auto-generated id", () => {
    const wrapper = mount(Checkbox);
    const label = wrapper.get("label");
    const input = wrapper.get("input");
    expect(label.attributes("for")).toBe(input.attributes("id"));
    expect(input.attributes("id")).toBeTruthy();
  });

  it("uncontrolled: toggles and emits update:modelValue", async () => {
    const wrapper = mount(Checkbox);
    const input = wrapper.get("input");

    expect((input.element as HTMLInputElement).checked).toBe(false);
    await input.setValue(true);
    expect((input.element as HTMLInputElement).checked).toBe(true);
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual([true]);
  });

  it("controlled: reflects the prop and does not toggle on its own", async () => {
    const wrapper = mount(Checkbox, { props: { modelValue: false } });
    const input = wrapper.get("input");

    await input.setValue(true);
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual([true]);
    expect((input.element as HTMLInputElement).checked).toBe(false);
  });

  it("forwards native attrs (name, value, disabled) to the input, class to the label", () => {
    const wrapper = mount(Checkbox, {
      attrs: { name: "alerts", value: "on", disabled: true, class: "extra" },
    });
    const input = wrapper.get("input");
    const label = wrapper.get("label");
    expect(input.attributes("name")).toBe("alerts");
    expect(input.attributes("value")).toBe("on");
    expect((input.element as HTMLInputElement).disabled).toBe(true);
    expect(label.classes()).toEqual(["check", "extra"]);
  });
});

describe("Radio", () => {
  it("renders label.radio > input + .radio__box and toggles", async () => {
    const wrapper = mount(Radio, {
      attrs: { name: "tier" },
      slots: { default: () => "Clearance C" },
    });
    const label = wrapper.get("label.radio");
    expect(label.get("input").element.nextElementSibling?.className).toBe(
      "radio__box"
    );
    expect(label.text()).toContain("Clearance C");

    await label.get("input").setValue(true);
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual([true]);
  });
});

describe("RadioCard", () => {
  it("renders .radio-card with strong title and small description", () => {
    const wrapper = mount(RadioCard, {
      props: { name: "tier", value: "c", title: "Clearance C", description: "Full access" },
    });
    const label = wrapper.get("label.radio-card");
    expect(label.get("strong").text()).toBe("Clearance C");
    expect(label.get("small").text()).toBe("Full access");
    const input = label.get("input");
    expect(input.attributes("name")).toBe("tier");
    expect(input.attributes("value")).toBe("c");
  });

  it("omits <small> when there is no description", () => {
    const wrapper = mount(RadioCard, {
      props: { name: "tier", value: "c", title: "Clearance C" },
    });
    expect(wrapper.find("small").exists()).toBe(false);
  });
});

describe("Switch", () => {
  it("renders .switch > input + .switch__track with the accessible name", () => {
    const wrapper = mount(Switch, { props: { label: "Alerts" } });
    const wrapperEl = wrapper.get("span.switch");
    const input = wrapperEl.get("input");
    expect(input.attributes("aria-label")).toBe("Alerts");
    expect(input.attributes("role")).toBe("switch");
    expect(input.element.nextElementSibling?.className).toBe("switch__track");
  });

  it("toggles uncontrolled and emits update:modelValue", async () => {
    const wrapper = mount(Switch);
    await wrapper.get("input").setValue(true);
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual([true]);
    expect((wrapper.get("input").element as HTMLInputElement).checked).toBe(true);
  });
});

describe("SwitchRow", () => {
  it("renders .switch-row with text block and toggle", () => {
    const wrapper = mount(SwitchRow, {
      props: { title: "Scanlines", description: "CRT overlay", id: "rowScan" },
    });
    const label = wrapper.get("label.switch-row");
    expect(label.attributes("for")).toBe("rowScan");
    expect(label.get(".switch-row__text strong").text()).toBe("Scanlines");
    expect(label.get(".switch-row__text small").text()).toBe("CRT overlay");
    expect(label.get("input").attributes("id")).toBe("rowScan");
    expect(label.find("span.switch").exists()).toBe(true);
  });

  it("disabled reaches the input and change emits", async () => {
    const wrapper = mount(SwitchRow, {
      props: { title: "X", disabled: true },
    });
    const input = wrapper.get("input");
    expect((input.element as HTMLInputElement).disabled).toBe(true);

    await wrapper.setProps({ disabled: false });
    await input.setValue(true);
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual([true]);
  });
});

describe("FormField", () => {
  it("renders label, control, hint and error in template order", () => {
    const wrapper = mount(FormField, {
      props: {
        label: "CALLSIGN",
        htmlFor: "fCall",
        required: true,
        hint: "Unique handle.",
        error: "Required",
      },
      slots: { default: () => "" },
    });
    const field = wrapper.get(".field");
    expect(field.element.children[0]?.className).toBe("field__label");
    expect(field.get("label.field__label").attributes("for")).toBe("fCall");
    expect(field.get(".req").text()).toBe("*");
    expect(field.get(".field__hint").text()).toBe("Unique handle.");
    expect(field.get(".field__error").text()).toBe("Required");
  });

  it("invalid adds .is-invalid", () => {
    const wrapper = mount(FormField, {
      props: { label: "X", invalid: true, error: "bad" },
    });
    expect(wrapper.get(".field").classes()).toContain("is-invalid");
  });

  it("renders <p class=field__label> when no htmlFor (group label pattern)", () => {
    const wrapper = mount(FormField, { props: { label: "CLEARANCE TIER" } });
    const label = wrapper.get(".field > p.field__label");
    expect(label.text()).toContain("CLEARANCE TIER");
  });

  it("prefers slots over plain props", () => {
    const wrapper = mount(FormField, {
      props: { label: "prop" },
      slots: { label: () => "slot", hint: () => "hint slot" },
    });
    expect(wrapper.get("label.field__label, p.field__label").text()).toContain("slot");
    expect(wrapper.get(".field__hint").text()).toBe("hint slot");
  });
});