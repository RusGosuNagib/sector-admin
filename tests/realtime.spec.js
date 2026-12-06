import { test, expect } from "@playwright/test";

test.describe("realtime transport", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
  });

  test("polls, emits events and pauses", async ({ page }) => {
    let calls = 0;
    await page.route("**/mock-api/realtime*", (route) => {
      calls += 1;
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: { value: calls }, requestId: "rt-" + calls })
      });
    });

    const result = await page.evaluate(async () => {
      const events = [];
      document.addEventListener("sector:realtime", (event) => events.push(event.detail.data.value));
      window.Sector.api.configure({ baseUrl: "/mock-api", retries: 0 });
      window.Sector.realtime.connect({ transport: "poll", endpoint: "realtime", interval: 60 });
      for (let i = 0; i < 50 && events.length < 2; i += 1) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      window.Sector.realtime.pause();
      const pausedAt = events.length;
      await new Promise((resolve) => setTimeout(resolve, 300));
      return { events, pausedAt, afterPause: events.length, connected: window.Sector.realtime.isConnected(), paused: window.Sector.realtime.isPaused() };
    });

    expect(result.events.length).toBeGreaterThanOrEqual(2);
    expect(result.afterPause).toBe(result.pausedAt);
    expect(result.connected).toBe(false);
    expect(result.paused).toBe(true);
    expect(calls).toBeGreaterThanOrEqual(2);
  });

  test("publishes the module in the Sector namespace", async ({ page }) => {
    const types = await page.evaluate(() => ({
      realtime: typeof window.Sector.realtime.connect,
      alias: typeof window.SectorRealtime.connect
    }));
    expect(types).toEqual({ realtime: "function", alias: "function" });
  });
});
