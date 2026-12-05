import { test, expect } from "@playwright/test";

test.describe("auth and error page pack", () => {
  test("registers a demo operator and returns to login", async ({ page }) => {
    await page.goto("/register.html", { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveText("Create account");
    await page.fill("#regName", "MIRA VOSS");
    await page.fill("#regEmail", "mira.voss@sector-ui.example");
    await page.fill("#regPass", "long-demo-passphrase");
    await page.locator('button[type="submit"]').click();

    await expect(page.locator(".toast", { hasText: "Request accepted" })).toBeVisible();
    await expect(page).toHaveURL(/login\.html$/);
  });

  test("sends a recovery link", async ({ page }) => {
    await page.goto("/forgot.html", { waitUntil: "networkidle" });
    await page.fill("#forgotEmail", "k.voss@sector-ui.example");
    await page.locator('button[type="submit"]').click();
    await expect(page.locator(".toast", { hasText: "Request accepted" })).toBeVisible();
  });

  test("unlocks a locked session", async ({ page }) => {
    await page.goto("/lock.html", { waitUntil: "networkidle" });
    await page.fill("#lockPass", "sector05");
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(/index\.html$/);
    await expect(page.locator("main")).toBeVisible();
  });
});
