import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tabs } from "./Tabs.js";

const items = [
  { value: "overview", label: "OVERVIEW" },
  { value: "specs", label: "SPECS" },
  { value: "logs", label: "LOGS", disabled: true },
];

function renderTabs(props: Partial<React.ComponentProps<typeof Tabs>> = {}) {
  return render(
    <Tabs items={items} {...props}>
      <Tabs.Panel value="overview">Overview panel</Tabs.Panel>
      <Tabs.Panel value="specs">Specs panel</Tabs.Panel>
      <Tabs.Panel value="logs">Logs panel</Tabs.Panel>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("renders a tablist with role=tab buttons and template classes", () => {
    renderTabs();
    const tablist = screen.getByRole("tablist");
    expect(tablist.className).toContain("tabs");
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(3);
    expect(tabs[0]!.className).toBe("tab is-active");
    expect(tabs[0]!.getAttribute("aria-selected")).toBe("true");
    expect(tabs[1]!.getAttribute("aria-selected")).toBe("false");
    expect((tabs[2] as HTMLButtonElement).disabled).toBe(true);
  });

  it("shows the first panel and hides the others (uncontrolled default)", () => {
    renderTabs();
    expect(screen.getByText("Overview panel")).not.toBeNull();
    const panels = document.querySelectorAll(".tab-panel");
    expect(panels).toHaveLength(3);
    expect((panels[1] as HTMLElement).hidden).toBe(true);
    expect((panels[2] as HTMLElement).hidden).toBe(true);
  });

  it("switches active tab and panel on click (uncontrolled)", async () => {
    const user = userEvent.setup();
    renderTabs();
    await user.click(screen.getByRole("tab", { name: "SPECS" }));

    expect(screen.getByRole("tab", { name: "SPECS" }).className).toContain(
      "is-active"
    );
    const panels = document.querySelectorAll(".tab-panel");
    expect((panels[0] as HTMLElement).hidden).toBe(true);
    expect((panels[1] as HTMLElement).hidden).toBe(false);
  });

  it("respects the controlled value and reports changes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Tabs items={items} value="specs" onValueChange={onValueChange}>
        <Tabs.Panel value="overview">Overview panel</Tabs.Panel>
        <Tabs.Panel value="specs">Specs panel</Tabs.Panel>
      </Tabs>
    );

    expect(screen.getByRole("tab", { name: "SPECS" }).className).toContain(
      "is-active"
    );
    expect((document.querySelectorAll(".tab-panel")[0] as HTMLElement).hidden).toBe(
      true
    );

    await user.click(screen.getByRole("tab", { name: "OVERVIEW" }));
    expect(onValueChange).toHaveBeenCalledWith("overview");
    // Still controlled: nothing changed without a parent update.
    expect(screen.getByRole("tab", { name: "SPECS" }).className).toContain(
      "is-active"
    );

    rerender(
      <Tabs items={items} value="overview" onValueChange={onValueChange}>
        <Tabs.Panel value="overview">Overview panel</Tabs.Panel>
        <Tabs.Panel value="specs">Specs panel</Tabs.Panel>
      </Tabs>
    );
    expect(screen.getByRole("tab", { name: "OVERVIEW" }).className).toContain(
      "is-active"
    );
  });

  it("navigates with arrow keys (skipping disabled tabs)", async () => {
    const user = userEvent.setup();
    renderTabs();
    const overview = screen.getByRole("tab", { name: "OVERVIEW" });
    overview.focus();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "SPECS" }).className).toContain(
      "is-active"
    );
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "SPECS" }));
  });

  it("wires aria-controls/labelledby between tabs and panels", () => {
    renderTabs();
    const overviewTab = screen.getByRole("tab", { name: "OVERVIEW" });
    const panel = document.querySelectorAll(".tab-panel")[0] as HTMLElement;
    expect(overviewTab.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.getAttribute("aria-labelledby")).toBe(overviewTab.id);
    expect(panel.getAttribute("role")).toBe("tabpanel");
  });
});
