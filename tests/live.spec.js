import { test, expect } from "@playwright/test";

test.describe("live telemetry demo", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
  });

  test("updates KPIs and the throughput series", async ({ page }) => {
    const revenue = page.locator('[data-live-kpi="revenue"]');
    const nodes = page.locator('[data-live-kpi="nodes"]');
    const flow = page.locator("[data-live-flow]");

    const before = {
      revenue: await revenue.textContent(),
      nodes: await nodes.textContent(),
      flow: await flow.textContent(),
      point: await page.evaluate(() => window.SectorData.charts["throughput-24h"].series[0].data.at(-1))
    };

    await page.evaluate(() => window.Sector.live.tick());

    await expect(revenue).not.toHaveText(before.revenue);
    await expect(nodes).not.toHaveText(before.nodes);
    await expect(flow).not.toHaveText(before.flow);

    const after = await page.evaluate(() => window.SectorData.charts["throughput-24h"].series[0].data.at(-1));
    expect(after).not.toBe(before.point);
  });

  test("pauses and resumes the live stream", async ({ page }) => {
    const toggle = page.locator("[data-live-toggle]");
    const status = page.locator(".live-status");

    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("[data-live-state]")).toHaveText("LIVE");

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("[data-live-state]")).toHaveText("PAUSED");
    await expect(status).toHaveClass(/is-paused/);
    expect(await page.evaluate(() => window.Sector.live.isLive())).toBe(false);

    const frozen = await page.locator('[data-live-kpi="revenue"]').textContent();
    await page.waitForTimeout(4300);
    await expect(page.locator('[data-live-kpi="revenue"]')).toHaveText(frozen);

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("[data-live-state]")).toHaveText("LIVE");
  });
});
