import { test, expect } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";

test.describe("template integrity", () => {
  test("every data-icon name exists in the SVG sprite", async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
    const paths = await page.evaluate(() => Object.keys(window.Sector.icons.paths));
    const root = new URL("../", import.meta.url);
    const files = (await readdir(root)).filter((name) => name.endsWith(".html"));
    const used = new Set();

    for (const file of files) {
      const html = await readFile(new URL(file, root), "utf8");
      for (const match of html.matchAll(/data-icon="([a-z0-9-]+)"/g)) used.add(match[1]);
    }

    const jsFiles = await readdir(new URL("assets/js/", root));
    for (const file of jsFiles.filter((name) => name.endsWith(".js"))) {
      const js = await readFile(new URL(`assets/js/${file}`, root), "utf8");
      for (const match of js.matchAll(/data-icon="([a-z0-9-]+)"/g)) used.add(match[1]);
      for (const match of js.matchAll(/\bicon\("([a-z0-9-]+)"\)/g)) used.add(match[1]);
      for (const match of js.matchAll(/\bicon:\s*"([a-z0-9-]+)"/g)) used.add(match[1]);
    }

    const missing = [...used].filter((name) => !paths.includes(name)).sort();
    expect(missing).toEqual([]);
  });

  test("triggers expose aria-expanded state", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/index.html", { waitUntil: "networkidle" });

    const burger = page.locator("[data-sidebar-toggle]");
    await expect(burger).toHaveAttribute("aria-expanded", "false");
    await burger.click();
    await expect(burger).toHaveAttribute("aria-expanded", "true");
    await page.locator("[data-sidebar-close]").first().click();
    await expect(burger).toHaveAttribute("aria-expanded", "false");

    await page.setViewportSize({ width: 1440, height: 1000 });
    const settings = page.locator("[data-settings-open]").first();
    await expect(settings).toHaveAttribute("aria-expanded", "false");
    await settings.click();
    await expect(settings).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(settings).toHaveAttribute("aria-expanded", "false");

    const bell = page.locator('[data-dropdown-toggle][aria-label="Notifications"]');
    await expect(bell).toHaveAttribute("aria-expanded", "false");
    await bell.click();
    await expect(bell).toHaveAttribute("aria-expanded", "true");
    await page.locator(".page-title").click();
    await expect(bell).toHaveAttribute("aria-expanded", "false");
  });
});
