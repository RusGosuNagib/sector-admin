import { test, expect } from "@playwright/test";

test.describe("users and roles", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/users.html", { waitUntil: "networkidle" });
  });

  test("filters the directory and invites an operator", async ({ page }) => {
    await expect(page.locator("[data-users-body] tr")).toHaveCount(8);
    await expect(page.locator("[data-user-count]")).toHaveText("8 USERS");

    await page.selectOption("[data-user-role-filter]", "admin");
    await expect(page.locator("[data-users-body] tr")).toHaveCount(1);
    await expect(page.locator("[data-users-body]")).toContainText("K. VOSS");

    await page.selectOption("[data-user-role-filter]", "all");
    await page.selectOption("[data-user-status-filter]", "inactive");
    await expect(page.locator("[data-users-body] tr")).toHaveCount(1);
    await expect(page.locator("[data-users-body]")).toContainText("E. NOVA");

    await page.selectOption("[data-user-status-filter]", "all");
    await page.locator("[data-invite-open]").click();
    await expect(page.locator("#inviteModal")).toHaveClass(/is-open/);
    await page.fill("#inviteName", "MIRA VOSS");
    await page.fill("#inviteEmail", "mira.voss@sector-ui.example");
    await page.selectOption("#inviteRole", "supervisor");
    await page.locator('[data-invite-form] button[type="submit"]').click();

    await expect(page.locator("#inviteModal")).not.toHaveClass(/is-open/);
    await expect(page.locator("[data-users-body]")).toContainText("MIRA VOSS");
    await expect(page.locator("[data-user-count]")).toHaveText("9 USERS");
  });

  test("deactivates a user from the list", async ({ page }) => {
    page.on("dialog", (dialog) => dialog.accept());

    const row = page.locator('[data-users-body] tr', { hasText: "N. HAYASHI" });
    await row.locator("[data-user-deactivate]").click();
    await expect(row).toContainText("INACTIVE");
    await expect(page.locator(".toast", { hasText: "Account deactivated" })).toBeVisible();
  });

  test("changes a role on the detail page", async ({ page }) => {
    await page.goto("/user.html?id=USR-0003", { waitUntil: "networkidle" });
    await expect(page.locator("[data-user-title]")).toHaveText("S. VOLKOV");
    await expect(page.locator("[data-user-role]")).toHaveText("OPERATOR");

    await page.locator(".radio-card", { hasText: "SUPERVISOR" }).click();
    await page.locator("[data-user-save-role]").click();

    await expect(page.locator(".toast", { hasText: "Role updated" })).toBeVisible();
    await expect(page.locator("[data-user-role]")).toHaveText("SUPERVISOR");

    await page.goto("/users.html", { waitUntil: "networkidle" });
    await expect(page.locator('[data-users-body] tr', { hasText: "S. VOLKOV" })).toContainText("SUPERVISOR");
  });

  test("protects the last active administrator", async ({ page }) => {
    await page.goto("/user.html?id=USR-0001", { waitUntil: "networkidle" });
    page.on("dialog", (dialog) => dialog.accept());

    await page.locator(".radio-card", { hasText: "VIEWER" }).click();
    await page.locator("[data-user-save-role]").click();
    await expect(page.locator(".toast", { hasText: "Cannot change role" })).toBeVisible();
    await expect(page.locator("[data-user-role]")).toHaveText("ADMIN");

    await page.locator("[data-user-deactivate]").first().click();
    await expect(page.locator(".toast", { hasText: "Cannot deactivate" })).toBeVisible();
    await expect(page.locator("[data-user-status]")).toHaveText("ACTIVE");
  });
});
