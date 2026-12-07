import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.describe("chart interaction and accessibility", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/charts.html", { waitUntil: "networkidle" });
  });

  test("shows a crosshair tooltip with label, series and units on hover", async ({ page }) => {
    const canvas = page.locator('canvas[data-set="throughput-30d"]');
    await expect.poll(() => canvas.evaluate((el) => !!el.__cpDrawn), { timeout: 4000 }).toBe(true);

    const box = await canvas.boundingBox();
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);

    const tip = page.locator(".chart-tip.is-visible");
    await expect(tip).toHaveCount(1);
    await expect(tip).toContainText("INBOUND");
    await expect(tip).toContainText("OUTBOUND");
    await expect(tip).toContainText("TB/S");
  });

  test("supports keyboard navigation and announces values", async ({ page }) => {
    const canvas = page.locator('canvas[data-set="throughput-30d"]');
    await expect(canvas).toHaveAttribute("role", "img");
    await expect(canvas).toHaveAttribute("tabindex", "0");

    await canvas.focus();
    await page.keyboard.press("End");

    const tip = page.locator(".chart-tip.is-visible");
    await expect(tip).toContainText("30");
    await expect(tip).toContainText("94 TB/S");

    const live = await canvas.evaluate((el) => {
      return Array.from(el.parentElement.querySelectorAll("[aria-live]"))
        .map((node) => node.textContent)
        .join(" ");
    });
    expect(live).toContain("INBOUND 94 TB/S");

    await page.keyboard.press("Home");
    await expect(tip).toContainText("01");
  });

  test("toggles series from the legend", async ({ page }) => {
    const canvas = page.locator('canvas[data-set="throughput-30d"]');
    await expect.poll(() => canvas.evaluate((el) => !!el.__cpDrawn), { timeout: 4000 }).toBe(true);

    const panel = page.locator("article.panel").filter({ has: canvas });
    const legend = panel.locator(".legend__item").first();

    await expect(legend).toHaveAttribute("role", "button");
    await expect(legend).toHaveAttribute("aria-pressed", "true");

    const before = await canvas.evaluate((el) => el.toDataURL());
    await legend.click();
    await expect(legend).toHaveAttribute("aria-pressed", "false");
    await expect(legend).toHaveClass(/is-off/);

    const after = await canvas.evaluate((el) => el.toDataURL());
    expect(after).not.toBe(before);

    await legend.click();
    await expect(legend).toHaveAttribute("aria-pressed", "true");
  });

  test("keeps spark canvases inside their chart cells", async ({ page }) => {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/charts.html", { waitUntil: "networkidle" });
      const sizes = await page.locator(".spark-cell__chart").evaluateAll((cells) =>
        cells.map((cell) => {
          const canvas = cell.querySelector("canvas");
          return {
            cell: cell.getBoundingClientRect().height,
            canvas: canvas.getBoundingClientRect().height
          };
        })
      );
      expect(sizes.length).toBe(6);
      for (const size of sizes) {
        expect(size.canvas, `spark canvas at ${width}px`).toBeLessThanOrEqual(size.cell + 1);
      }
    }
  });

  test("exposes a hidden data table and description for assistive tech", async ({ page }) => {
    const canvas = page.locator('canvas[data-set="throughput-30d"]');
    await expect.poll(() => canvas.evaluate((el) => !!el.__cpDrawn), { timeout: 4000 }).toBe(true);

    const id = await canvas.getAttribute("aria-describedby");
    expect(id).toMatch(/^chart-data-\d+$/);

    const table = page.locator(`#${id}`);
    await expect(table).toHaveClass(/sr-only/);
    await expect(table.locator("caption")).toContainText("30 day throughput data");
    await expect(table.locator("tbody tr")).toHaveCount(30);
    await expect(table.locator("tbody tr").first()).toContainText("48");
    await expect(table.locator("thead")).toContainText("INBOUND (TB/S)");

    const description = await canvas.getAttribute("aria-description");
    expect(description).toContain("series: INBOUND, OUTBOUND");
    expect(description).toContain("Units: TB/S");
  });

  test("exports the current chart as CSV with units", async ({ page }) => {
    const canvas = page.locator('canvas[data-set="throughput-30d"]');
    const panel = page.locator("article.panel").filter({ has: canvas });

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      panel.locator(".chart-tools__btn", { hasText: "CSV" }).click()
    ]);

    expect(download.suggestedFilename()).toBe("sector-30-day-throughput.csv");

    const csv = await readFile(await download.path(), "utf8");
    expect(csv.charCodeAt(0)).toBe(0xFEFF);
    expect(csv).toContain("Label,INBOUND (TB/S),OUTBOUND (TB/S)");
    expect(csv).toContain("01,48,31");
    expect(csv.split("\r\n")).toHaveLength(31);
  });

  test("exports the current canvas as PNG", async ({ page }) => {
    const canvas = page.locator('canvas[data-set="throughput-30d"]');
    const panel = page.locator("article.panel").filter({ has: canvas });

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      panel.locator(".chart-tools__btn", { hasText: "PNG" }).click()
    ]);

    expect(download.suggestedFilename()).toBe("sector-30-day-throughput.png");

    const png = await readFile(await download.path());
    expect(png.length).toBeGreaterThan(1000);
    expect(Array.from(png.subarray(0, 8))).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  });

  test("renders offscreen charts only when they enter the viewport", async ({ page }) => {
    const heat = page.locator('canvas[data-set="heat"]');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);

    expect(await heat.evaluate((el) => !!el.__cpDrawn)).toBe(false);

    await heat.scrollIntoViewIfNeeded();
    await expect.poll(() => heat.evaluate((el) => !!el.__cpDrawn), { timeout: 4000 }).toBe(true);
  });

  test("rebuilds the fallback table when the dashboard range changes", async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });

    const canvas = page.locator("#throughputChart");
    await expect(canvas).toHaveAttribute("data-set", "throughput-24h");

    const firstId = await canvas.getAttribute("aria-describedby");
    await expect(page.locator(`#${firstId} tbody tr`)).toHaveCount(24);

    await page.locator('[data-chart-tabs="#throughputChart"] [data-range="7d"]').click();
    await expect(canvas).toHaveAttribute("data-set", "throughput-7d");

    const nextId = await canvas.getAttribute("aria-describedby");
    expect(nextId).not.toBe(firstId);
    await expect(page.locator(`#${nextId} tbody tr`)).toHaveCount(7);
  });
});
