import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.describe("modern CSS experiments", () => {
  test("cross-document view transitions are opted in with a reduced-motion fallback", async ({ page }) => {
    const root = new URL("../", import.meta.url);
    const css = await readFile(new URL("assets/css/base.css", root), "utf8");
    const html = await readFile(new URL("index.html", root), "utf8");

    expect(css).toContain("@view-transition { navigation: auto; }");
    expect(css).toContain("::view-transition-new(root)");
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(html).toContain('name="view-transition" content="same-origin"');

    await page.goto("/index.html", { waitUntil: "networkidle" });
    const enabled = await page.evaluate(() => document.documentElement.lang === "en");
    expect(enabled).toBe(true);
  });

  test("panels are container-query contexts and chart meta stacks in narrow panels", async ({ page }) => {
    await page.goto("/charts.html", { waitUntil: "networkidle" });

    const type = await page.locator(".panel").first().evaluate((el) => getComputedStyle(el).containerType);
    expect(type).toBe("inline-size");

    const wide = await page.locator(".chart-meta").first().evaluate((el) => getComputedStyle(el).flexDirection);
    expect(wide).toBe("row");

    await page.setViewportSize({ width: 390, height: 900 });
    await page.reload({ waitUntil: "networkidle" });
    const narrow = await page.locator(".chart-meta").first().evaluate((el) => getComputedStyle(el).flexDirection);
    expect(narrow).toBe("column");
  });

  test("CSS-only dropdown fallback stays inside the viewport", async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
    await page.locator('[data-dropdown-toggle][aria-label="Notifications"]').click();

    const box = await page.locator(".dropdown.is-open .dropdown__panel").boundingBox();
    const viewport = page.viewportSize();

    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
  });
});
