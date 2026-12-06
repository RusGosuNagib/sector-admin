import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("light theme and white-label", () => {
  test("applies the light theme before paint and persists the choice", async ({ page }) => {
    await page.addInitScript(() => {
      if (!localStorage.getItem("sector.prefs")) {
        localStorage.setItem("sector.prefs", JSON.stringify({ theme: "light" }));
      }
    });
    await page.goto("/index.html", { waitUntil: "domcontentloaded" });

    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const tokens = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      return {
        bg: style.getPropertyValue("--bg").trim(),
        ink: style.getPropertyValue("--ink").trim(),
        accent: style.getPropertyValue("--accent").trim()
      };
    });
    expect(tokens.bg).toBe("#f2efe6");
    expect(tokens.ink).toBe("#161611");
    expect(tokens.accent).toBe("#946300");

    await page.goto("/settings.html", { waitUntil: "networkidle" });
    await page.locator('[data-settings-form] [data-theme-set="dark"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.locator('[data-settings-form] [data-theme-set="light"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });

  test("light theme keeps AA contrast on primary screens", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("sector.prefs", JSON.stringify({ theme: "light" }));
    });

    for (const path of ["index.html", "tables.html", "settings.html", "activity.html", "notifications.html"]) {
      await page.goto(`/${path}`, { waitUntil: "networkidle" });
      const results = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
      expect(results.violations, path).toEqual([]);
    }
  });

  test("light theme applies accessible preset accents", async ({ page }) => {
    await page.addInitScript(() => {
      if (!localStorage.getItem("sector.prefs")) {
        localStorage.setItem("sector.prefs", JSON.stringify({ theme: "light", accent: "yellow" }));
      }
    });
    await page.goto("/settings.html", { waitUntil: "networkidle" });

    const expected = {
      yellow: "#946300",
      cyan: "#006d8f",
      red: "#b3261e",
      green: "#3f6f00"
    };

    for (const [accent, value] of Object.entries(expected)) {
      await page.locator(`[data-settings-form] [data-accent-set="${accent}"]`).click();
      await expect(page.locator("html")).toHaveAttribute("data-accent", accent);
      const computed = await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--accent").trim()
      );
      expect(computed, accent).toBe(value);
    }

    await page.evaluate(() => {
      const prefs = JSON.parse(localStorage.getItem("sector.prefs"));
      prefs.accent = "cyan";
      localStorage.setItem("sector.prefs", JSON.stringify(prefs));
    });
    await page.goto("/components-3.html", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-accent", "cyan");
    const results = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
    expect(results.violations).toEqual([]);
  });

  test("brand config renames the shell and swaps the logo/favicon", async ({ page }) => {
    await page.addInitScript(() => {
      window.SECTOR_CONFIG = {
        brand: {
          name: "ACME OPS",
          subtitle: "CONTROL GRID",
          version: "9.9.9",
          startUrl: "tables.html",
          logo: "assets/img/icon-192.png",
          favicon: "assets/img/icon-192.png"
        }
      };
    });
    await page.goto("/index.html", { waitUntil: "networkidle" });

    await expect(page.locator(".brand__text strong")).toHaveText("ACME OPS");
    await expect(page.locator(".brand__text small")).toHaveText("CONTROL GRID");
    await expect(page.locator(".brand__ver")).toHaveText("V9.9.9");
    await expect(page.locator(".brand")).toHaveAttribute("href", "tables.html");
    await expect(page.locator(".brand__img")).toBeVisible();
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "assets/img/icon-192.png");
  });
});
