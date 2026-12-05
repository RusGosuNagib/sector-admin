import { test, expect } from "@playwright/test";

test.describe("global search", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
  });

  test("opens with the keyboard shortcut and shows a palette", async ({ page }) => {
    const input = page.locator(".search input");

    await page.keyboard.press("Control+k");
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute("aria-expanded", "true");

    const panel = page.locator("[data-search-results]");
    await expect(panel).toBeVisible();
    expect(await page.locator(".search-result").count()).toBeGreaterThan(10);
    await expect(page.locator(".search-group").first()).toHaveText("Pages");
  });

  test("finds a page and opens it with Enter", async ({ page }) => {
    const input = page.locator(".search input");
    await input.fill("forms");

    const results = page.locator(".search-result");
    await expect(results).toHaveCount(1);
    await expect(results.first()).toContainText("Operator Intake");
    await expect(input).toHaveAttribute("aria-activedescendant", "search-option-0");
    await expect(results.first()).toHaveAttribute("role", "option");

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/forms\.html$/);
  });

  test("supports arrow navigation across actions", async ({ page }) => {
    const input = page.locator(".search input");
    await input.fill("switch theme");

    const options = page.locator(".search-result");
    await expect(options).toHaveCount(4);

    await page.keyboard.press("ArrowDown");

    const activeId = await input.getAttribute("aria-activedescendant");
    expect(activeId).toBe("search-option-1");
    await expect(page.locator("#search-option-1")).toContainText("Cyan");

    await page.keyboard.press("Enter");
    await expect(page.locator("html")).toHaveAttribute("data-accent", "cyan");
    await expect(page.locator(".toast", { hasText: "Theme updated" })).toBeVisible();
  });

  test("shows an empty state and closes on Escape", async ({ page }) => {
    const input = page.locator(".search input");
    await input.fill("no-such-action");

    await expect(page.locator(".search-result")).toHaveCount(0);
    await expect(page.locator(".search-empty")).toContainText("No matches");

    await page.keyboard.press("Escape");
    await expect(page.locator("[data-search-results]")).toBeHidden();
    await expect(input).toHaveAttribute("aria-expanded", "false");
  });

  test("finds operators and transactions and filters the registry", async ({ page }) => {
    const input = page.locator(".search input");

    await input.fill("TRX-8432");
    const transaction = page.locator(".search-result").first();
    await expect(transaction).toContainText("TRX-8432");
    await expect(transaction).toContainText("N. HAYASHI");
    await transaction.click();

    await expect(page).toHaveURL(/tables\.html\?q=TRX-8432/);
    await expect(page.locator("[data-table-search]")).toHaveValue("TRX-8432");
    await expect(page.locator("table[data-table] tbody tr:visible")).toHaveCount(1);

    await page.goto("/index.html", { waitUntil: "networkidle" });
    await page.locator(".search input").fill("N. HAYASHI");
    const operator = page.locator(".search-result").first();
    await expect(operator).toContainText("N. HAYASHI");
    await operator.click();

    await expect(page).toHaveURL(/tables\.html\?q=N\.\+HAYASHI/);
    await expect(page.locator("[data-table-search]")).toHaveValue("N. HAYASHI");
    await expect(page.locator("table[data-table] tbody tr:visible")).toHaveCount(1);
  });

  test("runs the mark-all-read action from the palette", async ({ page }) => {
    const input = page.locator(".search input");
    await input.fill("mark all notifications");

    const result = page.locator(".search-result").first();
    await expect(result).toContainText("Mark all notifications read");
    await result.click();

    await expect(page.locator("[data-notifications-count]")).toHaveText("0 / 128");
    await expect(page.locator("[data-notifications-badge]")).toBeHidden();
  });
});

test.describe("notification center", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
  });

  test("shows the unread state and clears it with mark all read", async ({ page }) => {
    const badge = page.locator("[data-notifications-badge]");
    await expect(badge).toBeVisible();

    await page.locator('[data-dropdown-toggle][aria-label="Notifications"]').click();

    const count = page.locator("[data-notifications-count]");
    await expect(count).toHaveText("3 / 128");
    await expect(page.locator(".notif.is-unread")).toHaveCount(3);

    await page.locator("[data-notifications-read-all]").click();

    await expect(count).toHaveText("0 / 128");
    await expect(badge).toBeHidden();
    await expect(page.locator(".notif.is-read")).toHaveCount(8);
    await expect(page.locator(".notif__unread")).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe("/index.html");
  });

  test("marks a single notification read and persists it", async ({ page }) => {
    await page.locator('[data-dropdown-toggle][aria-label="Notifications"]').click();

    const count = page.locator("[data-notifications-count]");
    await expect(count).toHaveText("3 / 128");

    await page.locator(".notif").first().click();
    await expect(count).toHaveText("2 / 128");
    await expect(page.locator("[data-notifications-badge]")).toBeVisible();

    await page.reload({ waitUntil: "networkidle" });
    await page.locator('[data-dropdown-toggle][aria-label="Notifications"]').click();

    await expect(page.locator("[data-notifications-count]")).toHaveText("2 / 128");
    await expect(page.locator(".notif").first()).toHaveClass(/is-read/);
  });
});
