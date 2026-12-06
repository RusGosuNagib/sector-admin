import { test, expect } from "@playwright/test";

test.describe("observability", () => {
  test("reports sanitized errors to a custom sink", async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });

    const report = await page.evaluate(async () => {
      let captured = null;
      window.Sector.observe.configure({ reporter: (payload) => { captured = payload; } });
      window.Sector.observe.breadcrumb("test:step", { token: "secret", value: 1 });
      await window.Sector.observe.capture(new Error("password=abc boom"), { source: "test" });
      return captured;
    });

    expect(report.type).toBe("error");
    expect(report.message).toContain("[redacted]");
    expect(report.context.source).toBe("test");
    expect(report.breadcrumbs.length).toBeGreaterThan(0);
  });

  test("posts reports to the configured endpoint", async ({ page }) => {
    await page.addInitScript(() => {
      window.SECTOR_CONFIG = { observability: { enabled: true, endpoint: "/mock-api/events", sampleRate: 1 } };
    });
    await page.goto("/index.html", { waitUntil: "networkidle" });

    let body = null;
    await page.route("**/mock-api/events", (route) => {
      body = route.request().postDataJSON();
      return route.fulfill({ status: 204, body: "" });
    });

    await page.evaluate(() => window.Sector.observe.capture(new Error("endpoint test")));
    await expect.poll(() => body && body.message).toBe("endpoint test");
    expect(body.type).toBe("error");
  });
});
