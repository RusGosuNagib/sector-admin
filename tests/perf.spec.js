import { test, expect } from "@playwright/test";
import { readdir, readFile, stat } from "node:fs/promises";

test.describe("local font loading", () => {
  test("makes no external requests and loads the self-hosted fonts", async ({ page }) => {
    const requests = [];
    const failures = [];

    page.on("request", (request) => requests.push(request.url()));
    page.on("requestfailed", (request) => failures.push(request.url()));

    await page.goto("/index.html", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    const origin = new URL(page.url()).origin;
    const external = requests.filter((url) => !url.startsWith(origin));
    expect(external).toEqual([]);
    expect(failures).toEqual([]);

    const faces = await page.evaluate(() => Array.from(document.fonts).map((face) => ({
      family: face.family,
      weight: face.weight,
      status: face.status
    })));

    expect(faces).toEqual(expect.arrayContaining([
      { family: "Chakra Petch", weight: "400", status: "loaded" },
      { family: "Chakra Petch", weight: "500", status: "loaded" },
      { family: "Chakra Petch", weight: "600", status: "loaded" },
      { family: "Chakra Petch", weight: "700", status: "loaded" },
      { family: "Share Tech Mono", weight: "400", status: "loaded" }
    ]));

    const resources = await page.evaluate(() => performance.getEntriesByType("resource")
      .map((entry) => entry.name)
      .filter((name) => name.includes(".woff2")));

    expect(resources.length).toBeGreaterThan(0);
    expect(resources.every((url) => url.includes("/assets/fonts/"))).toBe(true);
  });

  test("preloads only the regular weights", async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });

    const preloads = await page.locator('link[rel="preload"][as="font"]').evaluateAll((links) =>
      links.map((link) => link.getAttribute("href"))
    );

    expect(preloads).toEqual([
      "assets/fonts/chakra-petch-400.woff2",
      "assets/fonts/share-tech-mono-400.woff2"
    ]);
  });

  test("every page avoids Google Fonts and ships OFL licences", async () => {
    const root = new URL("../", import.meta.url);
    const files = await readdir(root);

    for (const file of files.filter((name) => name.endsWith(".html"))) {
      const html = await readFile(new URL(file, root), "utf8");
      expect(html, file).not.toContain("fonts.googleapis.com");
      expect(html, file).not.toContain("fonts.gstatic.com");
    }

    const css = await readFile(new URL("assets/css/base.css", root), "utf8");
    expect(css.match(/@font-face/g)).toHaveLength(5);
    expect(css.match(/font-display: swap/g)).toHaveLength(5);

    const fonts = await readdir(new URL("assets/fonts/", root));
    expect(fonts.filter((name) => name.endsWith(".woff2"))).toHaveLength(5);
    expect(fonts).toEqual(expect.arrayContaining([
      "OFL-ChakraPetch.txt",
      "OFL-ShareTechMono.txt"
    ]));

    let bytes = 0;
    for (const name of fonts.filter((entry) => entry.endsWith(".woff2"))) {
      bytes += (await stat(new URL(`assets/fonts/${name}`, root))).size;
    }

    expect(bytes).toBeLessThan(60 * 1024);
  });

  test("renders the same fonts with external requests blocked", async ({ page }) => {
    await page.route(/^https?:\/\//, (route) => {
      const url = new URL(route.request().url());
      if (url.hostname === "127.0.0.1" || url.hostname === "localhost") return route.continue();
      return route.abort();
    });

    await page.goto("/index.html", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    const loaded = await page.evaluate(() => ({
      heading: document.querySelector(".page-title")?.textContent,
      chakra: document.fonts.check('16px "Chakra Petch"'),
      mono: document.fonts.check('16px "Share Tech Mono"')
    }));

    expect(loaded.heading).toBe("OPERATIONS OVERVIEW");
    expect(loaded.chakra).toBe(true);
    expect(loaded.mono).toBe(true);
  });
});
