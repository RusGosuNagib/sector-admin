import { test, expect } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";

const json = (route, status, body, headers = {}) => route.fulfill({
  status,
  headers: { "content-type": "application/json", ...headers },
  body: JSON.stringify(body)
});

test.describe("Sector API client", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
  });

  test("unwraps the success envelope", async ({ page }) => {
    await page.route("**/mock-api/ok", (route) => json(route, 200, {
      data: { value: 42 },
      meta: { page: 1, total: 1 },
      requestId: "req-ok"
    }));

    const result = await page.evaluate(async () => {
      window.Sector.api.configure({ baseUrl: "/mock-api", retries: 0 });
      const response = await window.Sector.api.get("ok");
      return { data: response.data, meta: response.meta, requestId: response.requestId };
    });

    expect(result).toEqual({ data: { value: 42 }, meta: { page: 1, total: 1 }, requestId: "req-ok" });
  });

  test("maps the error envelope to ApiError", async ({ page }) => {
    await page.route("**/mock-api/validation", (route) => json(route, 422, {
      error: {
        code: "VALIDATION_FAILED",
        message: "Callsign is already in use.",
        details: { callsign: ["Already taken"] },
        requestId: "req-error"
      }
    }));

    const error = await page.evaluate(async () => {
      window.Sector.api.configure({ baseUrl: "/mock-api", retries: 0 });
      try {
        await window.Sector.api.post("validation", { callsign: "SECTOR-05" });
      } catch (err) {
        return {
          name: err.name,
          status: err.status,
          code: err.code,
          details: err.details,
          requestId: err.requestId
        };
      }
      return null;
    });

    expect(error).toEqual({
      name: "ApiError",
      status: 422,
      code: "VALIDATION_FAILED",
      details: { callsign: ["Already taken"] },
      requestId: "req-error"
    });
  });

  test("retries transient failures and emits unauthorized events", async ({ page }) => {
    let attempts = 0;

    await page.route("**/mock-api/retry", (route) => {
      attempts += 1;
      if (attempts === 1) return json(route, 503, { error: { message: "Unavailable" } });
      return json(route, 200, { data: { ok: true }, requestId: "req-retry" });
    });

    const result = await page.evaluate(async () => {
      window.Sector.api.configure({ baseUrl: "/mock-api", retries: 2, timeout: 2000 });
      const response = await window.Sector.api.get("retry");
      return response.data;
    });

    expect(attempts).toBe(2);
    expect(result).toEqual({ ok: true });

    await page.route("**/mock-api/unauth", (route) => json(route, 401, {
      error: { code: "UNAUTHORIZED", message: "Session expired" }
    }));

    const status = await page.evaluate(() => new Promise((resolve) => {
      document.addEventListener("sector:api-unauthorized", (event) => {
        resolve(event.detail.error.status);
      }, { once: true });
      window.Sector.api.get("unauth").catch(() => {});
    }));

    expect(status).toBe(401);
  });

  test("load applies an envelope and updates data-backed blocks", async ({ page }) => {
    await page.route("**/mock-api/dashboard", (route) => json(route, 200, {
      data: {
        transactions: [
          { id: "TRX-9001", operator: "K. VOSS", sector: "NEON DISTRICT", amount: 1200, status: "complete", date: "2026-12-05T15:02" },
          { id: "TRX-9002", operator: "N. HAYASHI", sector: "OUTLANDS", amount: 3400, status: "pending", date: "2026-12-05T14:47" }
        ]
      },
      meta: { total: 2 },
      requestId: "req-dashboard"
    }));

    const result = await page.evaluate(async () => {
      await window.SectorData.load("/mock-api/dashboard");
      return {
        status: window.SectorData.state().status,
        count: window.SectorData.transactions.length,
        feed: document.querySelectorAll("[data-recent-transmissions] tr").length
      };
    });

    expect(result).toEqual({ status: "ready", count: 2, feed: 2 });
  });

  test("connect loads every resource and normalizes operators", async ({ page }) => {
    const resources = {
      transactions: [{ id: "TRX-9100", operator: "D. RIOS", sector: "DOCKSIDE", amount: 500, status: "complete", date: "2026-12-05T15:02" }],
      operators: [{ name: "D. RIOS", initials: "DR", code: "OP-0774" }],
      activity: [{ id: "ACT-1", at: "2026-12-05T15:02:00Z", type: "AUTH", operator: "D. RIOS", text: "Signed in", severity: "ok", ip: "10.0.0.1" }],
      notifications: [{ id: "NTF-1", icon: "bell", tone: "", title: "Test", text: "Fixture", at: "2026-12-05T15:00:00Z", read: false }],
      charts: { "throughput-24h": { type: "line", labels: ["00", "01"], series: [{ name: "INBOUND", color: "accent", data: [1, 2] }] } }
    };

    for (const [name, data] of Object.entries(resources)) {
      await page.route(`**/mock-api/${name}*`, (route) => json(route, 200, {
        data,
        meta: { page: 1, pageSize: 100, total: Array.isArray(data) ? data.length : 1, totalPages: 1 },
        requestId: `req-${name}`
      }));
    }

    const result = await page.evaluate(async () => {
      await window.SectorData.connect("/mock-api");
      const state = window.SectorData.state();
      return {
        status: state.status,
        transactions: window.SectorData.transactions.length,
        operator: window.SectorData.operators["D. RIOS"].code,
        activity: window.SectorData.activity.length,
        notifications: window.SectorData.notifications.length,
        feed: document.querySelectorAll("[data-recent-transmissions] tr").length
      };
    });

    expect(result).toEqual({
      status: "ready",
      transactions: 1,
      operator: "OP-0774",
      activity: 1,
      notifications: 1,
      feed: 1
    });
  });

  test("403 produces the forbidden state without a generic data error", async ({ page }) => {
    await page.route("**/mock-api/forbidden", (route) => json(route, 403, {
      error: { code: "FORBIDDEN", message: "No access" }
    }));

    const result = await page.evaluate(() => new Promise((resolve) => {
      let forbidden = false;
      document.addEventListener("sector:data-forbidden", () => { forbidden = true; }, { once: true });
      window.SectorData.load("/mock-api/forbidden").catch((error) => {
        resolve({ forbidden, status: error.status });
      });
    }));

    expect(result).toEqual({ forbidden: true, status: 403 });
    await expect(page.locator(".toast", { hasText: "Access denied" })).toBeVisible();
  });

  test("ships valid example envelopes", async () => {
    const root = new URL("../examples/api/", import.meta.url);
    const files = (await readdir(root)).filter((name) => name.endsWith(".json"));

    expect(files).toContain("dashboard.json");
    expect(files).toContain("transactions.json");

    for (const file of files) {
      const body = JSON.parse(await readFile(new URL(file, root), "utf8"));
      expect(body, file).toHaveProperty("data");
      expect(body, file).toHaveProperty("requestId");
    }
  });
});
