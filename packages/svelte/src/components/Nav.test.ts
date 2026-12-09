import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import Tabs from "./Tabs.svelte";
import Segmented from "./Segmented.svelte";
import IconButton from "./IconButton.svelte";
import TabsHarness from "./__TabsHarness.svelte";
import DropdownHarness from "./__DropdownHarness.svelte";

const items = [
  { value: "overview", label: "OVERVIEW" },
  { value: "specs", label: "SPECS" },
  { value: "logs", label: "LOGS", disabled: true },
];

function renderTabsHarness(props: {
  onValueChange?: (value: string) => void;
} = {}) {
  return render(TabsHarness, { props: { items, ...props } });
}

describe("Tabs", () => {
  it("renders a tablist with role=tab buttons and template classes", () => {
    renderTabsHarness();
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
    renderTabsHarness();
    expect(screen.getByText("Overview panel")).not.toBeNull();
    const panels = document.querySelectorAll(".tab-panel");
    expect(panels).toHaveLength(3);
    expect((panels[1] as HTMLElement).hidden).toBe(true);
    expect((panels[2] as HTMLElement).hidden).toBe(true);
  });

  it("switches active tab and panel on click; bind:value propagates", async () => {
    const user = userEvent.setup();
    const { container } = renderTabsHarness();
    await user.click(screen.getByRole("tab", { name: "SPECS" }));

    expect(screen.getByRole("tab", { name: "SPECS" }).className).toContain(
      "is-active"
    );
    const panels = document.querySelectorAll(".tab-panel");
    expect((panels[0] as HTMLElement).hidden).toBe(true);
    expect((panels[1] as HTMLElement).hidden).toBe(false);
    // Two-way binding: the harness state readout updated.
    expect(container.querySelector('[data-testid="value"]')!.textContent).toBe(
      "specs"
    );
  });

  it("reports changes via onValueChange (uncontrolled)", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderTabsHarness({ onValueChange });
    await user.click(screen.getByRole("tab", { name: "SPECS" }));
    expect(onValueChange).toHaveBeenCalledWith("specs");
  });

  it("follows a passed value prop and writes through on click", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    // No children needed: the controlled wiring only concerns the tablist.
    render(Tabs, { props: { items, value: "specs", onValueChange } });

    expect(screen.getByRole("tab", { name: "SPECS" }).className).toContain(
      "is-active"
    );
    expect((screen.getByRole("tab", { name: "SPECS" }) as HTMLButtonElement)
      .getAttribute("aria-selected")).toBe("true");

    await user.click(screen.getByRole("tab", { name: "OVERVIEW" }));
    expect(onValueChange).toHaveBeenCalledWith("overview");
    // Documented Svelte compromise vs React's strict controlled mode: the
    // write-through updates the (unbound) bindable prop locally, so the tab
    // DOES move even without a parent update. With `bind:value` the parent
    // state updates instead; React never moves without a re-render.
    expect(screen.getByRole("tab", { name: "OVERVIEW" }).className).toContain(
      "is-active"
    );
  });

  it("starts from defaultValue when uncontrolled", () => {
    render(Tabs, { props: { items, defaultValue: "specs" } });
    expect(screen.getByRole("tab", { name: "SPECS" }).className).toContain(
      "is-active"
    );
  });

  it("navigates with arrow keys, skipping disabled tabs", async () => {
    const user = userEvent.setup();
    renderTabsHarness();
    const overview = screen.getByRole("tab", { name: "OVERVIEW" });
    overview.focus();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "SPECS" }).className).toContain(
      "is-active"
    );
    expect(document.activeElement).toBe(
      screen.getByRole("tab", { name: "SPECS" })
    );

    // LOGS is disabled: the next ArrowRight wraps to OVERVIEW.
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "OVERVIEW" }).className).toContain(
      "is-active"
    );
  });

  it("wires aria-controls/labelledby between tabs and panels", () => {
    renderTabsHarness();
    const overviewTab = screen.getByRole("tab", { name: "OVERVIEW" });
    const panel = document.querySelectorAll(".tab-panel")[0] as HTMLElement;
    expect(overviewTab.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.getAttribute("aria-labelledby")).toBe(overviewTab.id);
    expect(panel.getAttribute("role")).toBe("tabpanel");
  });
});

describe("Segmented", () => {
  const segItems = [
    { value: "1d", label: "1D" },
    { value: "7d", label: "7D" },
    { value: "30d", label: "30D", disabled: true },
  ];

  it("renders a group with aria-pressed toggle buttons", () => {
    render(Segmented, { props: { items: segItems } });
    const group = screen.getByRole("group");
    expect(group.className).toContain("segmented");
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(3);
    expect(buttons[0]!.className).toContain("is-active");
    expect(buttons[0]!.getAttribute("aria-pressed")).toBe("true");
    expect(buttons[1]!.getAttribute("aria-pressed")).toBe("false");
    expect((buttons[2] as HTMLButtonElement).disabled).toBe(true);
  });

  it("defaults to the first enabled item", () => {
    render(Segmented, {
      props: {
        items: [
          { value: "off", label: "OFF", disabled: true },
          { value: "on", label: "ON" },
        ],
      },
    });
    const buttons = screen.getAllByRole("button");
    expect(buttons[0]!.getAttribute("aria-pressed")).toBe("false");
    expect(buttons[1]!.getAttribute("aria-pressed")).toBe("true");
  });

  it("switches active segment on click and reports changes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(Segmented, { props: { items: segItems, onValueChange } });
    await user.click(screen.getByRole("button", { name: "7D" }));

    expect(screen.getByRole("button", { name: "7D" }).className).toContain(
      "is-active"
    );
    expect(onValueChange).toHaveBeenCalledWith("7d");
  });

  it("disabled segments are not selectable", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(Segmented, { props: { items: segItems, onValueChange } });
    await user.click(screen.getByRole("button", { name: "30D" }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("applies the full preset and the group accessible name", () => {
    render(Segmented, {
      props: { items: segItems, full: true, ariaLabel: "Chart range" },
    });
    const group = screen.getByRole("group");
    expect(group.className).toContain("segmented--full");
    expect(group.getAttribute("aria-label")).toBe("Chart range");
  });
});

describe("Dropdown", () => {
  it("renders the panel hidden until opened (template is-open mechanism)", () => {
    render(DropdownHarness);
    const root = document.querySelector(".dropdown") as HTMLElement;
    // Svelte cannot inject aria-haspopup/aria-expanded into an arbitrary
    // trigger snippet (React/Vue clone the trigger); consumers add them.
    expect(root.className).toBe("dropdown");
    expect(document.querySelector(".dropdown__panel")).not.toBeNull();
  });

  it("toggles open state on trigger click", async () => {
    const user = userEvent.setup();
    render(DropdownHarness);
    const trigger = screen.getByRole("button", { name: "Notifications" });

    await user.click(trigger);
    expect(document.querySelector(".dropdown")!.className).toContain("is-open");

    await user.click(trigger);
    expect(document.querySelector(".dropdown")!.className).not.toContain(
      "is-open"
    );
  });

  it("preserves the trigger's own onClick and still opens", async () => {
    const user = userEvent.setup();
    const onTriggerClick = vi.fn();
    render(DropdownHarness, { props: { onTriggerClick } });
    await user.click(screen.getByRole("button", { name: "Notifications" }));
    expect(onTriggerClick).toHaveBeenCalledTimes(1);
    expect(document.querySelector(".dropdown")!.className).toContain("is-open");
  });

  it("closes on outside click", async () => {
    const user = userEvent.setup();
    render(DropdownHarness);
    await user.click(screen.getByRole("button", { name: "Notifications" }));
    expect(document.querySelector(".dropdown")!.className).toContain("is-open");

    await user.click(screen.getByTestId("outside"));
    expect(document.querySelector(".dropdown")!.className).not.toContain(
      "is-open"
    );
  });

  it("closes when an item is clicked", async () => {
    const user = userEvent.setup();
    render(DropdownHarness);
    await user.click(screen.getByRole("button", { name: "Notifications" }));
    expect(document.querySelector(".dropdown")!.className).toContain("is-open");

    await user.click(screen.getByRole("button", { name: "Mark all read" }));
    expect(document.querySelector(".dropdown")!.className).not.toContain(
      "is-open"
    );
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(DropdownHarness);
    const trigger = screen.getByRole("button", { name: "Notifications" });
    trigger.focus();
    await user.click(trigger);
    await user.keyboard("{Escape}");

    expect(document.querySelector(".dropdown")!.className).not.toContain(
      "is-open"
    );
    expect(document.activeElement).toBe(trigger);
  });

  it("renders item variants (danger class, link href, separator, head)", () => {
    render(DropdownHarness);
    const danger = screen.getByRole("button", { name: "Log out" });
    expect(danger.className).toContain("dropdown__item--danger");
    const link = screen.getByRole("link", { name: /Preferences/ });
    expect(link.getAttribute("href")).toBe("/settings");
    expect(document.querySelector(".dropdown__sep")).not.toBeNull();
    expect(document.querySelector(".dropdown__head")).not.toBeNull();
  });
});

describe("IconButton", () => {
  it("renders an icon-only button with aria-label and svg icon", () => {
    const { container } = render(IconButton, {
      props: { icon: "bell", label: "Notifications" },
    });
    const button = container.querySelector("button") as HTMLButtonElement;
    expect(button.className).toContain("icon-btn");
    expect(button.getAttribute("aria-label")).toBe("Notifications");
    expect(button.querySelector("svg")).not.toBeNull();
  });

  it("applies the small preset", () => {
    const { container } = render(IconButton, {
      props: { icon: "close", label: "Close", small: true },
    });
    expect(container.querySelector("button")!.className).toContain(
      "icon-btn--sm"
    );
  });

  it("forwards native handlers via rest props", async () => {
    const user = userEvent.setup();
    const onclick = vi.fn();
    const { container } = render(IconButton, {
      props: { icon: "settings", label: "Settings", onclick },
    });
    await user.click(container.querySelector("button")!);
    expect(onclick).toHaveBeenCalledTimes(1);
  });
});
