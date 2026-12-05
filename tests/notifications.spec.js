import { test, expect } from "@playwright/test";

test.describe("notification center", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/notifications.html", { waitUntil: "networkidle" });
  });

  test("groups notifications and filters by unread state", async ({ page }) => {
    await expect(page.locator("[data-notif-summary]")).toHaveText("3 UNREAD / 8 TOTAL");
    await expect(page.locator(".notif-card.is-unread")).toHaveCount(3);
    await expect(page.locator(".notif-card.is-read")).toHaveCount(5);
    expect(await page.locator(".notif-group__title").count()).toBeGreaterThan(1);

    await page.locator('[data-notif-filter="unread"]').click();
    await expect(page.locator(".notif-card")).toHaveCount(3);
    await expect(page.locator(".notif-card.is-read")).toHaveCount(0);

    await page.locator('[data-notif-filter="read"]').click();
    await expect(page.locator(".notif-card")).toHaveCount(5);
    await expect(page.locator(".notif-card.is-unread")).toHaveCount(0);

    await page.locator('[data-notif-filter="all"]').click();
    await expect(page.locator(".notif-card")).toHaveCount(8);
  });

  test("marks all read and updates the shared topbar badge", async ({ page }) => {
    const badge = page.locator("[data-notifications-badge]");
    await expect(badge).toBeVisible();

    await page.locator("[data-notif-read-all]").click();

    await expect(page.locator("[data-notif-summary]")).toHaveText("0 UNREAD / 8 TOTAL");
    await expect(page.locator(".notif-card.is-unread")).toHaveCount(0);
    await expect(badge).toBeHidden();

    await page.locator('[data-dropdown-toggle][aria-label="Notifications"]').click();
    await expect(page.locator("[data-notifications-count]")).toHaveText("0 / 128");
  });

  test("toggles one notification and deletes another", async ({ page }) => {
    const first = page.locator(".notif-card").first();
    await expect(first).toHaveClass(/is-unread/);

    await first.locator("[data-notif-toggle]").click();
    await expect(first).toHaveClass(/is-read/);
    await expect(page.locator("[data-notif-summary]")).toContainText("2 UNREAD");

    const before = await page.locator(".notif-card").count();
    await page.locator(".notif-card").first().locator("[data-notif-delete]").click();
    await expect(page.locator(".notif-card")).toHaveCount(before - 1);
    await expect(page.locator(".toast", { hasText: "Notification deleted" })).toBeVisible();

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator(".notif-card")).toHaveCount(before - 1);
  });

  test("shows an empty state when everything is read", async ({ page }) => {
    await page.locator("[data-notif-read-all]").click();
    await page.locator('[data-notif-filter="unread"]').click();

    await expect(page.locator(".notif-card")).toHaveCount(0);
    await expect(page.locator("[data-notif-empty]")).toBeVisible();
  });
});
