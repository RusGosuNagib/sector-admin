import { test, expect } from "@playwright/test";

const pages = [
  ["index.html", "index.html", "dashboard"],
  ["tables.html", "tables.html", "tables"],
  ["charts.html", "charts.html", "charts"],
  ["forms.html", "forms.html", "forms"],
  ["components.html", "components.html", "components"],
  ["elements.html", "elements.html", "visual"],
  ["profile.html", "profile.html", "profile"]
];

test.describe("shared shell", () => {
  for (const [path, href, pageId] of pages) {
    test(`${path} mounts one shared shell and active nav`, async ({ page }) => {
      await page.goto(`/${path}`, { waitUntil: "networkidle" });

      await expect(page.locator("sector-sidebar")).toHaveAttribute("data-ready", "true");
      await expect(page.locator("sector-topbar")).toHaveAttribute("data-ready", "true");
      await expect(page.locator("sector-settings")).toHaveAttribute("data-ready", "true");
      await expect(page.locator("sector-footer")).toHaveAttribute("data-ready", "true");

      await expect(page.locator("body")).toHaveAttribute("data-page", pageId);
      await expect(page.locator(".sidebar")).toHaveCount(1);
      await expect(page.locator(".topbar")).toHaveCount(1);
      await expect(page.locator("#settings")).toHaveCount(1);
      await expect(page.locator(".foot")).toHaveCount(1);

      const active = page.locator(".sidebar .nav-link.is-active");
      await expect(active).toHaveCount(1);
      await expect(active).toHaveAttribute("href", href);
    });
  }

  test("settings drawer works on every shell page", async ({ page }) => {
    for (const [path] of pages) {
      await page.goto(`/${path}`, { waitUntil: "networkidle" });
      await page.locator("[data-settings-open]").click();
      await expect(page.locator("#settings")).toHaveAttribute("aria-hidden", "false");
      await page.keyboard.press("Escape");
      await expect(page.locator("#settings")).toHaveAttribute("aria-hidden", "true");
    }
  });
});
