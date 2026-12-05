import { test, expect } from "@playwright/test";

const enabled = { auth: { enabled: true, persist: false } };

async function seed(page, role, extra = {}) {
  await page.addInitScript(({ role, extra }) => {
    if (location.pathname.endsWith("/login.html")) return;
    sessionStorage.setItem("sector.auth.session", JSON.stringify({
      token: "test-token",
      role,
      expiresAt: Date.now() + 60000,
      user: { name: role.toUpperCase(), initials: role.slice(0, 2).toUpperCase() },
      ...extra
    }));
  }, { role, extra });
  await page.addInitScript((config) => {
    window.SECTOR_CONFIG = config;
  }, enabled);
}

test.describe("authentication and RBAC", () => {
  test("redirects unauthenticated users to login with a safe next URL", async ({ page }) => {
    await page.addInitScript((config) => { window.SECTOR_CONFIG = config; }, enabled);
    await page.goto("/settings.html", { waitUntil: "domcontentloaded" });

    await expect(page).toHaveURL(/login\.html\?next=settings\.html/);
    expect(await page.evaluate(() => window.Sector.auth.isAuthenticated())).toBe(false);
  });

  test("login stores a session and returns to the requested page", async ({ page }) => {
    await page.addInitScript((config) => { window.SECTOR_CONFIG = config; }, enabled);
    await page.goto("/login.html?next=tables.html", { waitUntil: "networkidle" });

    await page.fill("#loginId", "OP-0001");
    await page.fill("#loginPass", "sector05");
    await page.locator('button[type="submit"]').click();

    await expect(page).toHaveURL(/\/tables\.html$/);
    await page.waitForLoadState("networkidle");
    const session = await page.evaluate(() => ({
      auth: window.Sector.auth.isAuthenticated(),
      role: window.Sector.auth.role(),
      stored: JSON.parse(sessionStorage.getItem("sector.auth.session"))
    }));

        expect(session.auth).toBe(true);
    expect(session.role).toBe("admin");
    expect(session.stored.token).toMatch(/^demo\./);
  });

  test("viewer role hides navigation and blocks privileged pages", async ({ page }) => {
    await seed(page, "viewer");
    await page.goto("/index.html", { waitUntil: "networkidle" });

    await expect(page.locator('.nav-link[href="tables.html"]')).toBeVisible();
    await expect(page.locator('.nav-link[href="forms.html"]')).toBeHidden();
    await expect(page.locator('.nav-link[href="settings.html"]')).toBeHidden();

    const permissions = await page.evaluate(() => ({
      read: window.Sector.auth.can("records:read"),
      delete: window.Sector.auth.can("records:delete"),
      forms: window.Sector.auth.canPage("forms")
    }));

    expect(permissions).toEqual({ read: true, delete: false, forms: false });

    await page.goto("/settings.html", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/index\.html$/);
  });

  test("admin sees privileged controls and can log out", async ({ page }) => {
    await seed(page, "admin");
    await page.goto("/settings.html", { waitUntil: "networkidle" });

    await expect(page.locator('.nav-link[href="forms.html"]')).toBeVisible();
    await expect(page.getByRole("button", { name: "Save settings" })).toBeVisible();

    await page.locator(".user-chip").click();
    await page.locator("[data-logout]").last().click();

    await expect(page).toHaveURL(/login\.html$/);
    expect(await page.evaluate(() => window.Sector.auth.isAuthenticated())).toBe(false);
  });

  test("expired sessions are cleared and guarded", async ({ page }) => {
    await seed(page, "admin", { expiresAt: Date.now() - 1000 });
    await page.goto("/index.html", { waitUntil: "domcontentloaded" });

    await expect(page).toHaveURL(/login\.html/);
    expect(await page.evaluate(() => window.Sector.auth.session())).toBe(null);
  });

  test("adds the CSRF token to mutating requests", async ({ page }) => {
    await seed(page, "admin");
    await page.goto("/index.html", { waitUntil: "networkidle" });

    await page.evaluate(() => {
      const meta = document.createElement("meta");
      meta.name = "csrf-token";
      meta.content = "csrf-test";
      document.head.appendChild(meta);
    });

    let header = null;
    await page.route("**/mock-api/csrf", (route) => {
      header = route.request().headers()["x-csrf-token"];
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: { ok: true } }) });
    });

    await page.evaluate(async () => {
      window.Sector.api.configure({ baseUrl: "/mock-api", retries: 0 });
      await window.Sector.api.post("csrf", { value: 1 });
    });

    expect(header).toBe("csrf-test");
  });
});
