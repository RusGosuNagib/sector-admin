import { test, expect } from "@playwright/test";

test.describe("interface density", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/tables.html", { waitUntil: "networkidle" });
  });

  test("switches between comfortable and compact and persists", async ({ page }) => {
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-density", "comfortable");

    await page.locator("[data-settings-open]").first().click();
    await page.getByRole("button", { name: "COMPACT" }).click();

    await expect(html).toHaveAttribute("data-density", "compact");
    await expect(page.locator(".content")).toHaveCSS("padding-top", "18px");
    await expect(page.locator("table[data-table] tbody td").first()).toHaveCSS("padding-top", "8px");

    await page.reload({ waitUntil: "networkidle" });
    await expect(html).toHaveAttribute("data-density", "compact");
    await expect(page.locator(".content")).toHaveCSS("padding-top", "18px");

    await page.locator("[data-settings-open]").first().click();
    await page.getByRole("button", { name: "COMFORTABLE" }).click();
    await expect(html).toHaveAttribute("data-density", "comfortable");
  });

  test("reset restores every appearance preference", async ({ page }) => {
    await page.locator("[data-sidebar-collapse]").click();
    await page.locator("[data-settings-open]").first().click();
    await page.getByRole("button", { name: "COMPACT" }).click();
    await page.locator('[data-accent-set="cyan"]').click();

    await expect(page.locator("html")).toHaveAttribute("data-accent", "cyan");

    await page.getByRole("button", { name: "Reset to defaults" }).click();

    await expect(page.locator("html")).toHaveAttribute("data-density", "comfortable");
    await expect(page.locator("html")).toHaveAttribute("data-accent", "yellow");
    await expect(page.locator("html")).toHaveAttribute("data-sidebar", "expanded");
    await expect(page.locator(".toast", { hasText: "Preferences reset" })).toBeVisible();
  });
});
