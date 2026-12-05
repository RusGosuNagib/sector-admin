import { test, expect } from "@playwright/test";

test.describe("data web components prototype", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
  });

  test("sector-chart creates a rendered canvas", async ({ page }) => {
    await page.evaluate(() => {
      const chart = document.createElement("sector-chart");
      chart.setAttribute("type", "spark");
      chart.setAttribute("values", "2,4,3,6,5,8");
      chart.setAttribute("label", "Prototype spark");
      chart.style.width = "320px";
      chart.id = "prototype-chart";
      document.body.appendChild(chart);
    });

    const canvas = page.locator("#prototype-chart canvas");
    await expect(canvas).toHaveCount(1);
    await expect(canvas).toHaveAttribute("data-chart", "spark");
    await expect(canvas).toHaveAttribute("aria-label", "Prototype spark");
    await expect.poll(() => canvas.evaluate((el) => el.width > 0)).toBe(true);
  });

  test("sector-table renders demo transactions", async ({ page }) => {
    await page.evaluate(() => {
      const table = document.createElement("sector-table");
      table.setAttribute("set", "transactions");
      table.setAttribute("limit", "4");
      table.setAttribute("label", "Prototype table");
      table.id = "prototype-table";
      document.body.appendChild(table);
    });

    const table = page.locator("#prototype-table table");
    await expect(table).toHaveAttribute("aria-label", "Prototype table");
    await expect(table.locator("tbody tr")).toHaveCount(4);
    await expect(table.locator("tbody tr").first()).toContainText("TRX-8432");
  });
});
