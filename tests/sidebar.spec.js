import { test, expect } from "@playwright/test";

test.describe("collapsible desktop sidebar", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/index.html", { waitUntil: "networkidle" });
  });

  test("collapses to an icon rail and persists the preference", async ({ page }) => {
    const toggle = page.locator("[data-sidebar-collapse]");
    const sidebar = page.locator("#sidebar");

    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(sidebar).toHaveCSS("width", "264px");

    await toggle.click();

    await expect(page.locator("html")).toHaveAttribute("data-sidebar", "collapsed");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveAttribute("aria-label", "Expand sidebar");
    await expect(sidebar).toHaveCSS("width", "76px");
    await expect(page.locator(".main")).toHaveCSS("margin-left", "76px");

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-sidebar", "collapsed");
    await expect(sidebar).toHaveCSS("width", "76px");
  });

  test("keeps links accessible and shows labels as tooltips", async ({ page }) => {
    await page.locator("[data-sidebar-collapse]").click();

    const link = page.locator('.nav-link[data-side-label="Charts"]');
    await expect(page.getByRole("link", { name: "Charts" })).toHaveCount(1);

    const tip = page.locator(".side-tip");
    await link.focus();
    await expect(tip).toBeVisible();
    await expect(tip).toHaveText("Charts");

    await link.evaluate((el) => el.blur());
    await expect(tip).toBeHidden();

    await link.focus();
    await expect(tip).toBeVisible();
    await expect(tip).toHaveText("Charts");
  });

  test("toggles from the keyboard", async ({ page }) => {
    const toggle = page.locator("[data-sidebar-collapse]");
    await toggle.focus();
    await page.keyboard.press("Enter");

    await expect(page.locator("html")).toHaveAttribute("data-sidebar", "collapsed");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    await page.keyboard.press("Space");
    await expect(page.locator("html")).toHaveAttribute("data-sidebar", "expanded");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  test("highlights the current components page", async ({ page }) => {
    for (const [path, label] of [
      ["components-2.html", "Components 2"],
      ["components-3.html", "Components 3"]
    ]) {
      await page.goto(`/${path}`, { waitUntil: "networkidle" });
      const link = page.locator(`.nav-link[data-side-label="${label}"]`);
      await expect(link).toHaveClass(/is-active/);
      await expect(link).toHaveAttribute("aria-current", "page");
      await expect(page.locator(".nav-link.is-active")).toHaveCount(1);
    }
  });

  test("does not apply the icon rail on mobile navigation", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: "networkidle" });

    await expect(page.locator("[data-sidebar-collapse]")).toBeHidden();

    await page.locator("[data-sidebar-toggle]").click();
    await expect(page.locator("body")).toHaveClass(/sidebar-open/);
    await expect(page.locator("#sidebar")).toHaveCSS("width", "264px");
  });
});
