import { test, expect } from "@playwright/test";

test.describe("calendar", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/calendar.html", { waitUntil: "networkidle" });
  });

  test("renders a month, navigates and selects a day", async ({ page }) => {
    const count = await page.locator("[data-calendar-grid] .calendar-day").count();
    expect(count % 7).toBe(0);
    expect(count).toBeGreaterThanOrEqual(35);
    const title = await page.locator("[data-calendar-title]").textContent();
    expect(title.length).toBeGreaterThan(4);

    await page.locator("[data-calendar-next]").click();
    await expect(page.locator("[data-calendar-title]")).not.toHaveText(title);
    await page.locator("[data-calendar-today]").click();

    const day = page.locator("[data-calendar-day]").nth(10);
    await day.click();
    await expect(day).toHaveClass(/is-selected/);
  });

  test("creates an event and shows it in the day list", async ({ page }) => {
    await page.locator("[data-event-open]").click();
    await expect(page.locator("#eventModal")).toHaveClass(/is-open/);
    await page.fill("#eventName", "Firewall drill");
    await page.fill("#eventDate", "2026-12-20");
    await page.fill("#eventTime", "11:30");
    await page.selectOption("#eventType", "audit");
    await page.locator('[data-event-form] button[type="submit"]').click();

    await expect(page.locator("#eventModal")).not.toHaveClass(/is-open/);
    await expect(page.locator(".toast", { hasText: "Event created" })).toBeVisible();
    await expect(page.locator("[data-calendar-day='2026-12-20']")).toContainText("Firewall drill");
    await expect(page.locator("[data-calendar-day-list]")).toContainText("Firewall drill");
  });

  test("prints without the shell", async ({ page }) => {
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".sidebar")).toBeHidden();
    await expect(page.locator(".topbar")).toBeHidden();
    await expect(page.locator(".calendar-panel")).toBeVisible();
  });
});
