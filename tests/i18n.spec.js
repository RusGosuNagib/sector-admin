import { test, expect } from "@playwright/test";

test.describe("en-US system locale", () => {
  test.use({ locale: "en-US" });

  test("formats the clock, money and dates for the system locale", async ({ page }) => {
    await page.goto("/tables.html", { waitUntil: "networkidle" });

    await expect(page.locator("[data-clock]")).toContainText(/AM|PM/);

    const amount = page.locator("table[data-table] tbody tr").first().locator(".amount");
    await expect(amount).toHaveText(/^\$32,100$/);

    const timestamp = page.locator("table[data-table] tbody tr").first().locator("td").nth(6);
    await expect(timestamp).toContainText("DEC");
    await expect(timestamp).toContainText(/AM|PM/);

    const formats = await page.evaluate(() => ({
      locale: window.Sector.i18n.locale,
      relative: window.Sector.i18n.formatRelativeTime("2026-12-05T20:58:00Z", "2026-12-05T21:00:00Z"),
      number: window.Sector.i18n.formatNumber(1234567.5),
      clock: window.Sector.i18n.formatClock(new Date("2026-12-05T21:04:05"))
    }));

    expect(formats.locale).toBe("en-US");
    expect(formats.relative).toBe("2 MIN. AGO");
    expect(formats.number).toBe("1,234,567.5");
    expect(formats.clock).toBe("09:04:05 PM");
  });
});

test.describe("ru-RU system locale", () => {
  test.use({ locale: "ru-RU" });

  test("switches numbers, dates and the clock to Russian formatting", async ({ page }) => {
    await page.goto("/tables.html", { waitUntil: "networkidle" });

    const clock = page.locator("[data-clock]");
    await expect(clock).toHaveText(/^\d{2}:\d{2}:\d{2}$/);
    await expect(clock).not.toContainText(/AM|PM/);

    const amount = page.locator("table[data-table] tbody tr").first().locator(".amount");
    await expect(amount).toContainText("32");
    await expect(amount).toContainText("$");

    const timestamp = page.locator("table[data-table] tbody tr").first().locator("td").nth(6);
    await expect(timestamp).toContainText("ДЕК");
    await expect(timestamp).not.toContainText(/AM|PM/);

    const formats = await page.evaluate(() => ({
      locale: window.Sector.i18n.locale,
      relative: window.Sector.i18n.formatRelativeTime("2026-12-05T20:58:00Z", "2026-12-05T21:00:00Z"),
      number: window.Sector.i18n.formatNumber(1234567.5),
      date: window.Sector.i18n.formatDateTime("2026-12-05T15:02"),
      hour12: window.Sector.i18n.usesHour12()
    }));

    expect(formats.locale).toBe("ru-RU");
    expect(formats.relative).toBe("2 МИН. НАЗАД");
    expect(formats.number).toMatch(/1\s234\s567,5/);
    expect(formats.date).toBe("05 ДЕК. · 15:02");
    expect(formats.hour12).toBe(false);
  });
});

test.describe("language override", () => {
  test.use({ locale: "en-US" });

  test("?lang=ru overrides the system locale and dictionary strings", async ({ page }) => {
    await page.goto("/index.html?lang=ru", { waitUntil: "networkidle" });

    const input = page.locator(".search input");
    await expect(input).toHaveAttribute("placeholder", "ПОИСК СТРАНИЦ И ДЕЙСТВИЙ…");
    await expect(page.locator("[data-clock]")).toHaveText(/^\d{2}:\d{2}:\d{2}$/);

    await input.fill("forms");
    await expect(page.locator(".search-group").first()).toHaveText("Страницы");

    await page.locator('[data-dropdown-toggle][aria-label="Notifications"]').click();
    await expect(page.locator("[data-notifications-read-all]")).toHaveText("ПРОЧИТАТЬ ВСЕ");

    const relative = await page.locator(".notif time").first().textContent();
    expect(relative).toContain("МИН");
  });
});

test.describe("runtime language switch", () => {
  test.use({ locale: "en-US" });

  test("switches shell copy to Russian and persists it", async ({ page }) => {
    await page.goto("/settings.html", { waitUntil: "networkidle" });
    await expect(page.getByRole("link", { name: "Tables" })).toBeVisible();

    await page.locator('[data-settings-form] [data-locale-set="ru"]').click();

    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect(page.getByRole("link", { name: "Таблицы" })).toBeVisible();
    await expect(page.locator(".nav-label").first()).toContainText("Обзор");
    await expect(page.locator(".search input")).toHaveAttribute("placeholder", "ПОИСК СТРАНИЦ И ДЕЙСТВИЙ…");

    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("sector.prefs")));
    expect(stored.locale).toBe("ru");

    await page.locator("[data-settings-open]").first().click();
    await expect(page.locator("#settingsTitle")).toHaveText("Внешний вид");
    await page.keyboard.press("Escape");

    await page.locator('[data-settings-form] [data-locale-set="en"]').click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("link", { name: "Tables" })).toBeVisible();
  });
});

test.describe("project configuration", () => {
  test("reads the currency and locale from SECTOR_CONFIG", async ({ page }) => {
    await page.addInitScript(() => {
      window.SECTOR_CONFIG = { currency: "EUR", locale: "de-DE" };
    });

    await page.goto("/tables.html", { waitUntil: "networkidle" });

    const amount = page.locator("table[data-table] tbody tr").first().locator(".amount");
    await expect(amount).toContainText("€");
    await expect(amount).toContainText("32.100");

    const config = await page.evaluate(() => ({
      currency: window.Sector.i18n.currency,
      locale: window.Sector.i18n.locale
    }));

    expect(config).toEqual({ currency: "EUR", locale: "de-DE" });
  });
});
