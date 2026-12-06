import { test, expect } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";
import { trackErrors } from "./helpers.js";

test.describe("security headers and CSP", () => {
  test("serves a strict CSP and hardening headers", async ({ page }) => {
    const response = await page.goto("/index.html", { waitUntil: "networkidle" });
    const headers = response.headers();

    const csp = headers["content-security-policy"];
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("style-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toContain("unsafe-inline");
    expect(csp).not.toContain("unsafe-eval");

    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("no-referrer");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["cross-origin-opener-policy"]).toBe("same-origin");
  });

  test("has no inline styles, scripts or event handlers", async () => {
    const root = new URL("../", import.meta.url);
    const files = await readdir(root);

    for (const file of files.filter((name) => name.endsWith(".html"))) {
      const html = await readFile(new URL(file, root), "utf8");
      expect(html, file).not.toMatch(/\sstyle="/);
      expect(html, file).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/i);
      expect(html, file).not.toMatch(/<style[\s>]/i);
      expect(html, file).not.toMatch(/\son[a-z]+="/i);
    }

    const jsFiles = await readdir(new URL("assets/js/", root));
    for (const file of jsFiles.filter((name) => name.endsWith(".js"))) {
      const js = await readFile(new URL(`assets/js/${file}`, root), "utf8");
      expect(js, file).not.toMatch(/\sstyle="/);
    }
  });

  test("keeps inline CSS variables working under CSP", async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });

    const values = await page.locator(".ring").first().evaluate((el) => ({
      value: getComputedStyle(el).getPropertyValue("--v").trim(),
      attr: el.getAttribute("data-var")
    }));

    expect(values.attr).toContain("--v:");
    expect(values.value).not.toBe("");
  });

  test("interactions do not trigger CSP violations", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/charts.html", { waitUntil: "networkidle" });

    const canvas = page.locator('canvas[data-set="throughput-30d"]');
    await expect.poll(() => canvas.evaluate((el) => !!el.__cpDrawn), { timeout: 4000 }).toBe(true);

    const box = await canvas.boundingBox();
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await expect(page.locator(".chart-tip.is-visible")).toBeVisible();

    await page.locator("[data-settings-open]").first().click();
    await expect(page.locator("#settings")).toHaveAttribute("aria-hidden", "false");
    await page.keyboard.press("Escape");

    expect(errors).toEqual([]);
  });

  test("ships a valid security.txt", async () => {
    const security = await readFile(new URL("../.well-known/security.txt", import.meta.url), "utf8");
    expect(security).toContain("Contact:");
    expect(security).toMatch(/Expires: \d{4}-\d{2}-\d{2}/);
  });

  test("ships deployment configs for Netlify, Vercel and nginx docs", async () => {
    const root = new URL("../", import.meta.url);
    const netlify = await readFile(new URL("_headers", root), "utf8");
    const vercel = await readFile(new URL("vercel.json", root), "utf8");
    const readme = await readFile(new URL("README.md", root), "utf8");

    for (const body of [netlify, vercel]) {
      expect(body).toContain("Content-Security-Policy");
      expect(body).toContain("X-Content-Type-Options");
      expect(body).toContain("Referrer-Policy");
      expect(body).toContain("frame-ancestors 'none'");
      expect(body).not.toContain("unsafe-inline");
    }

    expect(readme).toContain("add_header Content-Security-Policy");
    expect(readme).toContain("Формы демонстрационные");
  });
});
