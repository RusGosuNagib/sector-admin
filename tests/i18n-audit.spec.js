import { test, expect } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";

test.describe("translation coverage", () => {
  test("every data-i18n key exists in EN and RU", async ({ page }) => {
    await page.goto("/index.html?lang=en", { waitUntil: "networkidle" });
    const dictionaries = await page.evaluate(() => ({
      en: Object.keys(window.Sector.i18n.messages.en),
      ru: Object.keys(window.Sector.i18n.messages.ru)
    }));

    const root = new URL("../", import.meta.url);
    const files = (await readdir(root)).filter((name) => name.endsWith(".html"));
    const keys = new Set();

    for (const file of files) {
      const html = await readFile(new URL(file, root), "utf8");
      for (const match of html.matchAll(/data-i18n="([^"]+)"/g)) keys.add(match[1]);
      for (const match of html.matchAll(/data-i18n-attr="([^"]+)"/g)) {
        for (const pair of match[1].split(";")) {
          const key = pair.split(":")[1];
          if (key) keys.add(key.trim());
        }
      }
    }

    const missingEn = [...keys].filter((key) => !dictionaries.en.includes(key));
    const missingRu = [...keys].filter((key) => !dictionaries.ru.includes(key));

    expect(missingEn).toEqual([]);
    expect(missingRu).toEqual([]);
  });

  test("applies Russian copy, plurals and correct html lang", async ({ page }) => {
    await page.goto("/activity.html?lang=ru", { waitUntil: "networkidle" });

    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.locator("[data-i18n='activity.audit']")).toHaveText("Журнал аудита");
    await expect(page.locator("[data-activity-count]")).toContainText("СОБЫТИЙ");

    const plural = await page.evaluate(() => ({
      one: window.Sector.i18n.plural("activity.count", 1),
      few: window.Sector.i18n.plural("activity.count", 3),
      many: window.Sector.i18n.plural("activity.count", 5)
    }));

    expect(plural).toEqual({ one: "1 СОБЫТИЕ", few: "3 СОБЫТИЯ", many: "5 СОБЫТИЙ" });
  });

  test("translates forms, tables, dashboard and charts prose", async ({ page }) => {
    await page.goto("/forms.html?lang=ru", { waitUntil: "networkidle" });
    await expect(page.locator("h2.panel__title").first()).toHaveText("ИДЕНТИЧНОСТЬ ОПЕРАТОРА");
    await expect(page.locator('label[for="fFirst"]')).toContainText("ИМЯ");
    await expect(page.getByText("Сохранить оператора", { exact: true })).toBeVisible();

    await page.goto("/tables.html?lang=ru", { waitUntil: "networkidle" });
    await expect(page.getByText("ВСЕГО ЗАПИСЕЙ")).toBeVisible();
    await expect(page.getByText("ЗАПИСИ ТРАНЗАКЦИЙ")).toBeVisible();

    await page.goto("/index.html?lang=ru", { waitUntil: "networkidle" });
    await expect(page.getByText("ВАЛОВАЯ ВЫРУЧКА")).toBeVisible();
    await expect(page.getByText("Монитор пропускной способности")).toBeVisible();

    await page.goto("/charts.html?lang=ru", { waitUntil: "networkidle" });
    await expect(page.getByText("Динамика выручки")).toBeVisible();
  });

  test("translates notifications and settings chrome", async ({ page }) => {
    await page.goto("/notifications.html?lang=ru", { waitUntil: "networkidle" });

    await expect(page.locator('[data-notif-filter="unread"]')).toHaveText("НЕПРОЧИТАННЫЕ");
    await expect(page.locator("[data-notif-summary]")).toContainText("НЕПРОЧИТАННЫХ");
    await expect(page.locator("[data-notif-empty] p")).toHaveText("По текущему фильтру ничего не найдено.");

    await page.goto("/settings.html?lang=ru", { waitUntil: "networkidle" });
    await expect(page.locator("[data-i18n='settings.profile']")).toHaveText("Профиль");
    await expect(page.locator("[data-i18n='settings.save']")).toHaveText("Сохранить настройки");
    await expect(page.locator("#sName").locator("xpath=preceding-sibling::label[1]")).toHaveText("ОТОБРАЖАЕМОЕ ИМЯ");
  });
});
