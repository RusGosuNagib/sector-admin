import { test, expect } from "@playwright/test";

test.describe("settings page", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/settings.html", { waitUntil: "networkidle" });
  });

  test("saves profile fields locally and restores them", async ({ page }) => {
    await page.fill("#sName", "MIRA VOSS");
    await page.fill("#sEmail", "mira.voss@sector-ui.example");
    await page.fill("#sCall", "SECTOR-77");
    await page.selectOption("#sRole", "ADMINISTRATOR");

    await expect(page.locator("[data-preview-name]")).toHaveText("MIRA VOSS");
    await expect(page.locator("[data-preview-call]")).toHaveText("#SECTOR-77");

    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page.locator(".toast", { hasText: "Settings saved" })).toBeVisible();

    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("sector.profile")));
    expect(stored.displayName).toBe("MIRA VOSS");
    expect(stored.role).toBe("ADMINISTRATOR");

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("#sName")).toHaveValue("MIRA VOSS");
    await expect(page.locator("[data-preview-email]")).toHaveText("mira.voss@sector-ui.example");
  });

  test("generates and revokes demo API tokens", async ({ page }) => {
    await page.fill("#tokenName", "CI pipeline");
    await page.locator("[data-token-create]").click();

    const row = page.locator(".token-row").first();
    await expect(row).toContainText("CI pipeline");
    await expect(row.locator("code")).toContainText("sk-sector-");
    await expect(row.locator("code")).toContainText("••••");

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("sector.apiTokens")));
    expect(saved).toHaveLength(1);
    expect(saved[0].name).toBe("CI pipeline");

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator(".token-row")).toHaveCount(1);

    await page.locator("[data-token-revoke]").click();
    await expect(page.locator(".token-row")).toHaveCount(0);
    await expect(page.locator(".token-empty")).toBeVisible();
  });

  test("appearance controls work from the page", async ({ page }) => {
    await page.locator('[data-settings-form] [data-accent-set="cyan"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-accent", "cyan");

    await page.locator('[data-settings-form] [data-density-set="compact"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-density", "compact");

    await page.locator("[data-settings-form] [data-prefs-reset]").click();
    await expect(page.locator("html")).toHaveAttribute("data-accent", "yellow");
    await expect(page.locator("html")).toHaveAttribute("data-density", "comfortable");
  });

  test("clears local profile and token data", async ({ page }) => {
    await page.fill("#tokenName", "Temp");
    await page.locator("[data-token-create]").click();
    await page.getByRole("button", { name: "Save settings" }).click();

    await page.locator("[data-settings-clear]").click();
    await expect(page.locator(".toast", { hasText: "Local data cleared" })).toBeVisible();
    await page.waitForTimeout(800);

    const stored = await page.evaluate(() => ({
      profile: localStorage.getItem("sector.profile"),
      tokens: localStorage.getItem("sector.apiTokens")
    }));

    expect(stored.profile).toBeNull();
    expect(stored.tokens).toBeNull();
  });
});
