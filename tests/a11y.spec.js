import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { pages } from "./helpers.js";

const contrastExcluded = new Set(["elements.html"]);

test.describe("accessibility audit", () => {
  for (const path of pages) {
    test(`${path} has no axe violations`, async ({ page }) => {
      await page.goto(`/${path}`, { waitUntil: "networkidle" });

      const builder = new AxeBuilder({ page });
      // The Visual Kit intentionally showcases low-contrast surveillance
      // motifs; it keeps the non-contrast audit only.
      if (contrastExcluded.has(path)) builder.disableRules(["color-contrast"]);

      const results = await builder.analyze();
      expect(results.violations).toEqual([]);
    });
  }
});

test.describe("accessibility modes", () => {
  test("prefers-contrast: more strengthens readable tokens", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("sector.prefs", JSON.stringify({ theme: "dark" }));
    });
    await page.goto("/index.html", { waitUntil: "networkidle" });
    await page.emulateMedia({ contrast: "more" });

    const values = await page.evaluate(() => ({
      matches: matchMedia("(prefers-contrast: more)").matches,
      dim: getComputedStyle(document.documentElement).getPropertyValue("--dim").trim(),
      line: getComputedStyle(document.documentElement).getPropertyValue("--line-2").trim(),
      border: getComputedStyle(document.querySelector(".panel")).borderTopColor
    }));

    expect(values.matches).toBe(true);
    expect(values.dim).toBe("#c2c3ba");
    expect(values.line).toBe("#85878f");
    expect(values.border).toBe("rgb(92, 94, 102)");
  });

  test("forced-colors mode swaps custom colors for system colors", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("sector.prefs", JSON.stringify({ theme: "dark" }));
    });
    await page.goto("/index.html", { waitUntil: "networkidle" });
    await page.emulateMedia({ forcedColors: "active" });

    const values = await page.evaluate(() => ({
      matches: matchMedia("(forced-colors: active)").matches,
      dim: getComputedStyle(document.documentElement).getPropertyValue("--dim").trim(),
      borderWidth: getComputedStyle(document.querySelector(".btn")).borderTopWidth
    }));

    expect(values.matches).toBe(true);
    expect(values.dim).toBe("CanvasText");
    expect(values.borderWidth).toBe("1px");
  });

  test("prefers-reduced-transparency removes backdrop blur", async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });

    const before = await page.locator(".modal").evaluate((el) => getComputedStyle(el).backdropFilter);
    expect(before).toContain("blur");

    const client = await page.context().newCDPSession(page);
    await client.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-transparency", value: "reduce" }]
    });

    const values = await page.evaluate(() => ({
      matches: matchMedia("(prefers-reduced-transparency: reduce)").matches,
      blur: getComputedStyle(document.querySelector(".modal")).backdropFilter
    }));

    expect(values.matches).toBe(true);
    expect(values.blur).toBe("none");
  });
});

test.describe("keyboard semantics", () => {
  test("form errors are programmatically associated", async ({ page }) => {
    await page.goto("/forms.html", { waitUntil: "networkidle" });
    await page.fill("#fFirst", "");
    await page.locator('button[type="submit"]').click();

    const input = page.locator("#fFirst");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    const describedBy = await input.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();

    const error = page.locator(`#${describedBy.split(/\s+/)[0]}`);
    await expect(error).toBeVisible();
  });

  test("sortable column exposes aria-sort", async ({ page }) => {
    await page.goto("/tables.html", { waitUntil: "networkidle" });
    const header = page.locator('th[data-sort="amount"]');
    await header.click();
    await expect(header).toHaveAttribute("aria-sort", "ascending");
    await header.click();
    await expect(header).toHaveAttribute("aria-sort", "descending");
  });

  test("clipped buttons keep a visible focus outline", async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });

    const button = page.locator(".btn").first();
    await button.focus();

    const values = await button.evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        clip: style.clipPath,
        offset: style.outlineOffset,
        width: style.outlineWidth
      };
    });

    expect(values.clip).not.toBe("none");
    expect(values.offset).toBe("-3px");
    expect(values.width).not.toBe("0px");
  });

  test("settings drawer is a modal dialog", async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
    await page.locator("[data-settings-open]").first().click();

    const drawer = page.locator("#settings");
    await expect(drawer).toHaveAttribute("role", "dialog");
    await expect(drawer).toHaveAttribute("aria-modal", "true");
    await expect(drawer).toHaveAttribute("aria-hidden", "false");
    expect(await drawer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  });
});
