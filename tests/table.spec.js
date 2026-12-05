import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.describe("registry table component", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/tables.html", { waitUntil: "networkidle" });
  });

  test("restores page, sort and page size from the URL", async ({ page }) => {
    await page.locator('th[data-sort="amount"]').click();
    await page.locator('[data-table-pager] [data-page="2"]').click();

    const url = new URL(page.url());
    expect(url.searchParams.get("sort")).toBe("amount");
    expect(url.searchParams.get("dir")).toBe("asc");
    expect(url.searchParams.get("page")).toBe("2");

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator('th[data-sort="amount"]')).toHaveAttribute("aria-sort", "ascending");
    await expect(page.locator("[data-table-pager] .is-active")).toHaveText("2");
    await expect(page.locator("table[data-table] tbody tr:visible")).toHaveCount(4);
    await expect(page.locator("table[data-table] tbody tr:visible").first()).toHaveAttribute("data-amount", "22010");

    await page.selectOption("[data-table-size]", "25");
    await expect(page.locator("table[data-table] tbody tr:visible")).toHaveCount(12);
    expect(new URL(page.url()).searchParams.get("size")).toBe("25");
  });

  test("search is debounced and shows an empty state", async ({ page }) => {
    await page.fill("[data-table-search]", "no-such-record");
    await expect(page.locator("table[data-table] tbody tr:visible")).toHaveCount(0);
    await expect(page.locator("[data-table-empty]")).toBeVisible();

    await page.fill("[data-table-search]", "");
    await expect(page.locator("table[data-table] tbody tr:visible")).toHaveCount(8);
    await expect(page.locator("[data-table-empty]")).toBeHidden();
  });

  test("keyboard sorting updates aria-sort", async ({ page }) => {
    const header = page.locator('th[data-sort="amount"]');
    await header.focus();
    await page.keyboard.press("Enter");
    await expect(header).toHaveAttribute("aria-sort", "ascending");
    await page.keyboard.press(" ");
    await expect(header).toHaveAttribute("aria-sort", "descending");
  });

  test("exports a real CSV with BOM", async ({ page }) => {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("[data-table-export]").click()
    ]);

    expect(download.suggestedFilename()).toMatch(/^sector-registry-\d{4}-\d{2}-\d{2}\.csv$/);

    const filePath = await download.path();
    const csv = await readFile(filePath, "utf8");

    expect(csv.charCodeAt(0)).toBe(0xFEFF);
    expect(csv).toContain("TRX-8432");
    expect(csv).toContain("N. HAYASHI");
    expect(csv.split("\r\n").length).toBeGreaterThan(10);
  });

  test("bulk delete supports undo", async ({ page }) => {
    await page.locator("table[data-table] tbody tr").first().locator(".check__box").click();
    await expect(page.locator("[data-bulk]")).toHaveClass(/is-visible/);

    await page.locator("[data-bulk-delete]").click();
    await expect(page.locator("table[data-table] tbody tr")).toHaveCount(11);
    await expect(page.locator(".toast__action")).toContainText("Undo");

    await page.locator(".toast__action").click();
    await expect(page.locator("table[data-table] tbody tr")).toHaveCount(12);
    await expect(page.locator("tbody tr[data-id='TRX-8432']")).toHaveCount(1);
  });

  test("loading skeleton is available for async datasets", async ({ page }) => {
    await page.evaluate(() => document.dispatchEvent(new CustomEvent("sector:data-loading")));
    await expect(page.locator("[data-table-loading]")).toBeVisible();
    await expect(page.locator(".table-wrap")).toBeHidden();

    await page.evaluate(() => document.dispatchEvent(new CustomEvent("sector:data-rendered")));
    await expect(page.locator("[data-table-loading]")).toBeHidden();
    await expect(page.locator(".table-wrap")).toBeVisible();
    await expect(page.locator("table[data-table] tbody tr")).toHaveCount(12);
  });
});
