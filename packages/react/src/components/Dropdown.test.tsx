import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Dropdown } from "./Dropdown.js";

function renderDropdown(props: Partial<React.ComponentProps<typeof Dropdown>> = {}) {
  return render(
    <Dropdown
      trigger={
        <button type="button" className="icon-btn" aria-label="Notifications">
          bell
        </button>
      }
      {...props}
    >
      <Dropdown.Head>
        <span>NOTIFICATIONS</span>
      </Dropdown.Head>
      <Dropdown.Item icon="check">Mark all read</Dropdown.Item>
      <Dropdown.Separator />
      <Dropdown.Link href="/settings" icon="settings">
        Preferences
      </Dropdown.Link>
      <Dropdown.Item danger>Log out</Dropdown.Item>
    </Dropdown>
  );
}

describe("Dropdown", () => {
  it("renders the panel hidden until opened (template is-open mechanism)", () => {
    renderDropdown();
    const root = document.querySelector(".dropdown") as HTMLElement;
    expect(root.className).toBe("dropdown");
    const trigger = screen.getByRole("button", { name: "Notifications" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("true");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector(".dropdown__panel")).not.toBeNull();
  });

  it("toggles open state on trigger click and merges aria-expanded", async () => {
    const user = userEvent.setup();
    renderDropdown();
    const trigger = screen.getByRole("button", { name: "Notifications" });

    await user.click(trigger);
    expect(document.querySelector(".dropdown")!.className).toContain("is-open");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    await user.click(trigger);
    expect(document.querySelector(".dropdown")!.className).not.toContain("is-open");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("preserves the trigger's own onClick", async () => {
    const user = userEvent.setup();
    const onTriggerClick = vi.fn();
    renderDropdown({
      trigger: (
        <button type="button" className="icon-btn" onClick={onTriggerClick}>
          x
        </button>
      ),
    });
    await user.click(screen.getByRole("button", { name: "x" }));
    expect(onTriggerClick).toHaveBeenCalledTimes(1);
    expect(document.querySelector(".dropdown")!.className).toContain("is-open");
  });

  it("closes on outside click", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Dropdown
          trigger={
            <button type="button" className="icon-btn">
              bell
            </button>
          }
        >
          <Dropdown.Item>Item</Dropdown.Item>
        </Dropdown>
        <button type="button" data-testid="outside">
          outside
        </button>
      </div>
    );
    await user.click(screen.getByRole("button", { name: "bell" }));
    expect(document.querySelector(".dropdown")!.className).toContain("is-open");

    await user.click(screen.getByTestId("outside"));
    expect(document.querySelector(".dropdown")!.className).not.toContain("is-open");
  });

  it("closes when an item is clicked", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    renderDropdown({ onOpenChange });
    await user.click(screen.getByRole("button", { name: "Notifications" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    await user.click(screen.getByRole("button", { name: "Mark all read" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(document.querySelector(".dropdown")!.className).not.toContain("is-open");
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    renderDropdown();
    const trigger = screen.getByRole("button", { name: "Notifications" });
    trigger.focus();
    await user.click(trigger);
    await user.keyboard("{Escape}");

    expect(document.querySelector(".dropdown")!.className).not.toContain("is-open");
    expect(document.activeElement).toBe(trigger);
  });

  it("renders item variants (danger class, link href, separator)", () => {
    renderDropdown();
    const danger = screen.getByRole("button", { name: "Log out" });
    expect(danger.className).toContain("dropdown__item--danger");
    const link = screen.getByRole("link", { name: /Preferences/ });
    expect(link.getAttribute("href")).toBe("/settings");
    expect(document.querySelector(".dropdown__sep")).not.toBeNull();
    expect(document.querySelector(".dropdown__head")).not.toBeNull();
  });
});
