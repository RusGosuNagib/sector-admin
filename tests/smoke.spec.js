import { test, expect } from "@playwright/test";
import { pages, viewports, trackErrors, expectNoOverflow } from "./helpers.js";

test.describe("page smoke", () => {
  for (const path of pages) {
    test(`${path} renders without console errors`, async ({ page }) => {
      const errors = trackErrors(page);
      const response = await page.goto(`/${path}`, { waitUntil: "networkidle" });

      expect(response?.status()).toBe(200);
      await expect(page.locator("main")).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
});

test.describe("responsive shell", () => {
  for (const width of viewports) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });

      for (const path of pages) {
        await page.goto(`/${path}`, { waitUntil: "domcontentloaded" });
        await expectNoOverflow(page);
      }
    });
  }
});
