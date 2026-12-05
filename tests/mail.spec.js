import { test, expect } from "@playwright/test";

test.describe("secure mail", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/mail.html", { waitUntil: "networkidle" });
  });

  test("opens a thread and marks it read", async ({ page }) => {
    await expect(page.locator("[data-mail-list] .mail-item")).toHaveCount(3);
    const first = page.locator("[data-mail-list] .mail-item").first();
    await expect(first).toHaveClass(/is-unread/);

    await first.click();
    await expect(page.locator("[data-mail-thread]")).toContainText("Relay maintenance window");
    await expect(first).not.toHaveClass(/is-unread/);
  });

  test("filters folders and searches messages", async ({ page }) => {
    await page.locator('[data-mail-folder="sent"]').click();
    await expect(page.locator("[data-mail-list] .mail-item")).toHaveCount(1);
    await expect(page.locator("[data-mail-list]")).toContainText("Re: Relay maintenance");

    await page.locator('[data-mail-folder="inbox"]').click();
    await page.fill("[data-mail-search]", "clearance");
    await expect(page.locator("[data-mail-list] .mail-item")).toHaveCount(1);
    await expect(page.locator("[data-mail-list]")).toContainText("Clearance request");
  });

  test("composes a message into Sent", async ({ page }) => {
    await page.locator("[data-mail-compose]").click();
    await expect(page.locator("#composeModal")).toHaveClass(/is-open/);
    await page.fill("#composeTo", "N. HAYASHI");
    await page.fill("#composeSubject", "Shift handover");
    await page.fill("#composeBody", "Night shift takes over at 22:00.");
    await page.locator('[data-compose-form] button[type="submit"]').click();

    await expect(page.locator("#composeModal")).not.toHaveClass(/is-open/);
    await expect(page.locator("[data-mail-list]")).toContainText("Shift handover");
    await expect(page.locator(".toast", { hasText: "Message sent" })).toBeVisible();
  });

  test("stars and deletes a message", async ({ page }) => {
    await page.locator("[data-mail-list] .mail-item").first().click();
    await page.locator("[data-mail-star]").click();
    await expect(page.locator("[data-mail-star]")).toContainText("Unstar");
    await page.locator("[data-mail-delete]").click();
    await expect(page.locator(".toast", { hasText: "Message deleted" })).toBeVisible();
    await expect(page.locator("[data-mail-list] .mail-item")).toHaveCount(2);
  });
});
