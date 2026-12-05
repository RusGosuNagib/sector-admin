import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.describe("activity log", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/activity.html", { waitUntil: "networkidle" });
  });

  test("filters events by type, operator and free text", async ({ page }) => {
    const rows = page.locator("[data-activity-body] tr");
    await expect(rows).toHaveCount(15);
    await expect(page.locator("[data-activity-count]")).toHaveText("15 EVENTS");
    await expect(page.locator("[data-activity-timeline] li")).toHaveCount(8);

    await page.selectOption("[data-activity-type]", "AUTH");
    await expect(rows).toHaveCount(3);
    await expect(page.locator("[data-activity-auth]")).toHaveText("3");

    await page.selectOption("[data-activity-type]", "all");
    await page.selectOption("[data-activity-operator]", "K. VOSS");
    await expect(rows).toHaveCount(2);

    await page.locator("[data-activity-reset]").click();
    await expect(rows).toHaveCount(15);

    await page.fill("[data-activity-search]", "TRX-8432");
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText("N. HAYASHI");
  });

  test("shows an empty state", async ({ page }) => {
    await page.fill("[data-activity-search]", "no-such-event");
    await expect(page.locator("[data-activity-body] tr")).toHaveCount(0);
    await expect(page.locator("[data-activity-empty]")).toBeVisible();
    await expect(page.locator("[data-activity-count]")).toHaveText("0 EVENTS");
  });

  test("exports the filtered activity as CSV", async ({ page }) => {
    await page.selectOption("[data-activity-type]", "EXPORT");

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("[data-activity-export]").click()
    ]);

    expect(download.suggestedFilename()).toMatch(/^sector-activity-\d{4}-\d{2}-\d{2}\.csv$/);
    const csv = await readFile(await download.path(), "utf8");
    expect(csv.charCodeAt(0)).toBe(0xFEFF);
    expect(csv).toContain("ID,Type,Operator,Event,Source IP");
    expect(csv).toContain("ACT-1038");
    expect(csv).not.toContain("ACT-1042");
  });
});
