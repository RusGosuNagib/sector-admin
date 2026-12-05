import { test, expect } from "@playwright/test";

const config = {
  search: { enabled: true, endpoint: "/mock-api/search", debounce: 40, minLength: 2, limit: 5 }
};

test.describe("server-side command palette", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((value) => { window.SECTOR_CONFIG = value; }, config);
    await page.goto("/index.html", { waitUntil: "networkidle" });
  });

  test("merges local and remote results", async ({ page }) => {
    await page.route("**/mock-api/search*", (route) => route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        data: {
          pages: [{ title: "Remote Settings", page: "settings", meta: "From API" }],
          operators: [{ name: "R. REMOTE", code: "OP-9001" }],
          transactions: [{ id: "TRX-9001", operator: "R. REMOTE", sector: "OUTLANDS" }]
        },
        meta: { total: 3 }
      })
    }));

    const input = page.locator(".search input");
    await input.fill("remote");
    await expect(page.locator(".search-result", { hasText: "Remote Settings" })).toBeVisible();
    await expect(page.locator(".search-result", { hasText: "R. REMOTE" })).toBeVisible();
    await expect(page.locator(".search-result", { hasText: "TRX-9001" })).toBeVisible();
  });

  test("shows a local fallback when the search service fails", async ({ page }) => {
    await page.route("**/mock-api/search*", (route) => route.fulfill({ status: 503, body: "" }));

    const input = page.locator(".search input");
    await input.fill("settings");
    await expect(page.locator(".search-error")).toContainText("unavailable");
    await expect(page.locator(".search-result", { hasText: "Settings" }).first()).toBeVisible();
  });

  test("filters remote pages by role", async ({ page }) => {
    await page.addInitScript(() => {
      window.SECTOR_CONFIG = {
        search: { enabled: true, endpoint: "/mock-api/search", debounce: 40, minLength: 2, limit: 5 },
        auth: { enabled: true, persist: false }
      };
      sessionStorage.setItem("sector.auth.session", JSON.stringify({
        token: "t", role: "viewer", expiresAt: Date.now() + 60000, user: { name: "V", initials: "V" }
      }));
    });
    await page.goto("/index.html", { waitUntil: "networkidle" });

    await page.route("**/mock-api/search*", (route) => route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        data: {
          pages: [
            { title: "Remote Settings", page: "settings" },
            { title: "Remote Profile", page: "profile" }
          ]
        }
      })
    }));

    const input = page.locator(".search input");
    await input.fill("remote");
    await expect(input).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".search-result", { hasText: "Remote Profile" })).toBeVisible();
    await expect(page.locator(".search-result", { hasText: "Remote Settings" })).toHaveCount(0);
  });

  test("remembers recent searches, recent pages and pinned queries", async ({ page }) => {
    const input = page.locator(".search input");

    await input.fill("forms");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/forms\.html$/);

    await page.locator(".search input").focus();
    await expect(page.locator(".search-group", { hasText: "Recent searches" })).toBeVisible();
    await expect(page.locator(".search-result", { hasText: "forms" }).first()).toBeVisible();
    await expect(page.locator(".search-group", { hasText: "Recent pages" })).toBeVisible();

    await page.locator(".search input").fill("charts");
    await page.keyboard.press("Alt+Enter");
    const pinned = await page.evaluate(() => JSON.parse(localStorage.getItem("sector.search.pinned")));
    expect(pinned).toContain("charts");

    await page.locator(".search input").fill("");
    await expect(page.locator(".search-group", { hasText: "Pinned searches" })).toBeVisible();
    await expect(page.locator(".search-result", { hasText: "charts" }).first()).toBeVisible();
  });
});
