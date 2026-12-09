import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox } from "./Checkbox.js";
import { FormField } from "./FormField.js";
import { Input } from "./Input.js";
import { Switch } from "./Switch.js";

describe("Checkbox", () => {
  it("renders the template structure (label.check > input + .check__box + text)", () => {
    render(<Checkbox>Telemetry grid</Checkbox>);
    const label = document.querySelector("label.check") as HTMLLabelElement;
    expect(label).not.toBeNull();
    const input = label.querySelector('input[type="checkbox"]')!;
    expect(input.nextElementSibling!.className).toBe("check__box");
    expect(label.textContent).toContain("Telemetry grid");
  });

  it("uncontrolled: toggles and reports changes", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Checkbox onCheckedChange={onCheckedChange}>X</Checkbox>);
    const input = screen.getByRole("checkbox") as HTMLInputElement;

    expect(input.checked).toBe(false);
    await user.click(input);
    expect(input.checked).toBe(true);
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it("controlled: reflects the prop and does not toggle on its own", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Checkbox checked={false} onCheckedChange={onCheckedChange}>
        X
      </Checkbox>
    );
    const input = screen.getByRole("checkbox") as HTMLInputElement;

    await user.click(input);
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    expect(input.checked).toBe(false);
  });
});

describe("FormField", () => {
  it("renders label, control, hint and error in template order", () => {
    render(
      <FormField label="CALLSIGN" htmlFor="fCall" required hint="Unique handle." error="Required">
        <Input id="fCall" />
      </FormField>
    );
    const field = document.querySelector(".field") as HTMLElement;
    expect(field.children[0]!.className).toBe("field__label");
    expect(field.querySelector(".field__label label, label.field__label")!.getAttribute("for")).toBe(
      "fCall"
    );
    expect(field.querySelector(".req")!.textContent).toBe("*");
    expect(field.children[1]!.className).toBe("input");
    expect(field.querySelector(".field__hint")!.textContent).toBe("Unique handle.");
    expect(field.querySelector(".field__error")!.textContent).toBe("Required");
  });

  it("invalid adds .is-invalid", () => {
    render(
      <FormField label="X" invalid error="bad">
        <Input />
      </FormField>
    );
    expect(document.querySelector(".field")!.className).toContain("is-invalid");
  });

  it("renders <p class=field__label> when no htmlFor (group label pattern)", () => {
    render(<FormField label="CLEARANCE TIER" />);
    const label = document.querySelector(".field > p.field__label");
    expect(label).not.toBeNull();
    expect(label!.textContent).toContain("CLEARANCE TIER");
  });
});

describe("Switch", () => {
  it("renders .switch > input + .switch__track", () => {
    render(<Switch label="Alerts" />);
    const wrapper = document.querySelector(".switch") as HTMLElement;
    const input = wrapper.querySelector('input[type="checkbox"]')!;
    expect(input.getAttribute("aria-label")).toBe("Alerts");
    expect(input.nextElementSibling!.className).toBe("switch__track");
  });
});
