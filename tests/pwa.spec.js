import { test, expect } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";

function pngSize(buffer) {
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20)
  };
}

test.describe("social preview and install metadata", () => {
  test("every page has Open Graph, Twitter and manifest metadata", async () => {
    const root = new URL("../", import.meta.url);
    const files = (await readdir(root)).filter((name) => name.endsWith(".html") && !name.startsWith("."));

    for (const file of files) {
      const html = await readFile(new URL(file, root), "utf8");
      expect(html, file).toContain('property="og:image"');
      expect(html, file).toContain("og-cover.png");
      expect(html, file).toContain('name="twitter:card"');
      expect(html, file).toContain('rel="manifest"');
      expect(html, file).toContain('rel="apple-touch-icon"');
      expect(html, file).toContain('name="description"');
    }
  });

  test("serves a valid manifest and correctly sized icons", async ({ page, request }) => {
    const response = await request.get("/manifest.webmanifest");
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toContain("application/manifest+json");

    const manifest = await response.json();
    expect(manifest.name.toLowerCase()).toContain("sector");
    expect(manifest.start_url).toBe("index.html");
    expect(manifest.icons).toEqual(expect.arrayContaining([
      expect.objectContaining({ sizes: "192x192", purpose: "any" }),
      expect.objectContaining({ sizes: "512x512", purpose: "any" }),
      expect.objectContaining({ sizes: "512x512", purpose: "maskable" })
    ]));

    await page.goto("/index.html", { waitUntil: "networkidle" });
    const sizes = await page.evaluate(async () => {
      const load = (src) => new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve({ src, width: image.naturalWidth, height: image.naturalHeight });
        image.onerror = reject;
        image.src = src;
      });
      return Promise.all([
        load("assets/img/og-cover.png"),
        load("assets/img/icon-192.png"),
        load("assets/img/icon-512.png"),
        load("assets/img/apple-touch-icon.png")
      ]);
    });

    expect(sizes).toEqual(expect.arrayContaining([
      { src: "assets/img/og-cover.png", width: 1200, height: 630 },
      { src: "assets/img/icon-192.png", width: 192, height: 192 },
      { src: "assets/img/icon-512.png", width: 512, height: 512 },
      { src: "assets/img/apple-touch-icon.png", width: 180, height: 180 }
    ]));
  });

  test("ships robots and sitemap for the demo domain", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Sitemap: https://rusgosunagib.github.io/sector-admin/sitemap.xml");

    const sitemap = await (await request.get("/sitemap.xml")).text();
    const urls = sitemap.match(/<loc>/g) || [];
    expect(urls).toHaveLength(30);
    expect(sitemap).toContain("https://rusgosunagib.github.io/sector-admin/settings.html");
    expect(sitemap).toContain("https://rusgosunagib.github.io/sector-admin/notifications.html");
  });

  test("ships a service worker and an offline fallback", async ({ page, request }) => {
    const sw = await (await request.get("/sw.js")).text();
    expect(sw).toMatch(/sector-v\d+/);
    expect(sw).toContain("offline.html");
    expect(sw).toContain("fetch(request)");
    expect(sw).toContain('request.destination === "style"');

    await page.goto("/offline.html", { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveText("Signal temporarily lost");
    await expect(page.locator('a[href="index.html"]').first()).toBeVisible();
  });

  test("the generated PNG files have the expected dimensions", async () => {
    const root = new URL("../", import.meta.url);
    const cover = pngSize(await readFile(new URL("assets/img/og-cover.png", root)));
    expect(cover).toEqual({ width: 1200, height: 630 });

    const icon = pngSize(await readFile(new URL("assets/img/icon-512.png", root)));
    expect(icon).toEqual({ width: 512, height: 512 });
  });
});
