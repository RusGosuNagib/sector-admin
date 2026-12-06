import { test, expect } from "@playwright/test";

test.describe("custom accent theme", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/settings.html", { waitUntil: "networkidle" });
  });

  test("derives accent tokens from a custom color and persists", async ({ page }) => {
    const input = page.locator('[data-settings-form] [data-accent-custom]');

    await input.evaluate((el) => {
      el.value = "#00ffcc";
      el.dispatchEvent(new Event("change", { bubbles: true }));
    });

    await expect(page.locator("html")).toHaveAttribute("data-accent", "custom");

    const tokens = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      return {
        accent: style.getPropertyValue("--accent").trim(),
        soft: style.getPropertyValue("--accent-soft").trim(),
        line: style.getPropertyValue("--accent-line").trim(),
        ink: style.getPropertyValue("--accent-ink").trim()
      };
    });

    expect(tokens.accent).toBe("#00ffcc");
    expect(tokens.soft).toContain("rgba");
    expect(tokens.line).toContain("rgba");
    expect(tokens.ink).toBe("#0a0a0a");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#00ffcc");

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-accent", "custom");
    await expect(page.locator('[data-settings-form] [data-accent-custom]')).toHaveValue("#00ffcc");
  });

  test("warns about low-contrast colors", async ({ page }) => {
    const input = page.locator('[data-settings-form] [data-accent-custom]');
    await input.evaluate((el) => {
      el.value = "#101010";
      el.dispatchEvent(new Event("change", { bubbles: true }));
    });

    await expect(page.locator(".toast", { hasText: "Low contrast accent" })).toBeVisible();
  });

  test("returns to a preset palette and clears custom tokens", async ({ page }) => {
    const input = page.locator('[data-settings-form] [data-accent-custom]');
    await input.evaluate((el) => {
      el.value = "#00ffcc";
      el.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await expect(page.locator("html")).toHaveAttribute("data-accent", "custom");

    await page.locator('[data-settings-form] [data-accent-set="yellow"]').click();

    await expect(page.locator("html")).toHaveAttribute("data-accent", "yellow");
    const tokens = await page.evaluate(() => ({
      inline: document.documentElement.style.getPropertyValue("--accent").trim(),
      computed: getComputedStyle(document.documentElement).getPropertyValue("--accent").trim(),
      meta: document.querySelector('meta[name="theme-color"]').getAttribute("content")
    }));
    expect(tokens.inline).toBe(tokens.computed);
    expect(tokens.meta).toBe(tokens.computed);
  });
});
