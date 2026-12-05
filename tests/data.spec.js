import { test, expect } from "@playwright/test";

test.describe("demo data layer", () => {
  test("dashboard recent and registry use the same records", async ({ page }) => {
    await page.goto("/tables.html", { waitUntil: "networkidle" });

    expect(await page.evaluate(() => window.SectorData.transactions.length)).toBe(12);
    const tableRow = page.locator("table[data-table] tbody tr").first();
    const tableId = await tableRow.getAttribute("data-id");
    const tableAmount = await tableRow.getAttribute("data-amount");

    await page.goto("/index.html", { waitUntil: "networkidle" });
    const recentRow = page.locator("tbody[data-recent-transmissions] tr").first();

    await expect(page.locator("tbody[data-recent-transmissions] tr")).toHaveCount(5);
    await expect(recentRow.locator(".cell-id")).toHaveText(tableId);
    await expect(recentRow.locator(".amount")).toHaveText("$" + Number(tableAmount).toLocaleString("en-US"));
  });

  test("incidents, sessions and notifications are data-driven", async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
    await expect(page.locator("[data-incident-feed] > li")).toHaveCount(4);
    await expect(page.locator(".notif")).toHaveCount(8);

    await page.goto("/profile.html", { waitUntil: "networkidle" });
    await expect(page.locator("tbody[data-sessions-body] tr")).toHaveCount(3);
  });

  test("chart datasets live in the data layer", async ({ page }) => {
    await page.goto("/charts.html", { waitUntil: "networkidle" });

    const hasSet = await page.evaluate(() => {
      return !!(window.SectorData.charts && window.SectorData.charts["throughput-30d"]);
    });

    expect(hasSet).toBe(true);
    await expect(page.locator('canvas[data-set="throughput-30d"]')).toBeVisible();
  });
});
