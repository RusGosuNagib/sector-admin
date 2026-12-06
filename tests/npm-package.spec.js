import { test, expect } from "@playwright/test";
import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { promisify } from "node:util";

const run = promisify(execFile);

test.describe("npm package preparation", () => {
  test("keeps package metadata and versions in sync", async () => {
    const { stdout } = await run(process.execPath, ["scripts/check-version.mjs"], { cwd: process.cwd() });
    expect(stdout).toContain("version 1.0.7 is in sync");

    const pkg = JSON.parse(await readFile("package.json", "utf8"));
    expect(pkg.private).toBe(true);
    expect(pkg.publishConfig.provenance).toBe(true);
    expect(pkg.files).toEqual(expect.arrayContaining(["docs/**", "assets/**", "manifest.webmanifest"]));
    expect(pkg.scripts["prepublishOnly"]).toContain("npm test");
  });

  test("packs only runtime/docs files and excludes tests/backlog", async () => {
    const { stdout } = await run("npm", ["pack", "--dry-run", "--json"], { cwd: process.cwd(), maxBuffer: 10 * 1024 * 1024 });
    const result = JSON.parse(stdout)[0];
    const files = result.files.map((file) => file.path.replace(/\\/g, "/"));

    expect(files).toContain("index.html");
    expect(files).toContain("docs/api.md");
    expect(files).toContain("brand.json");
    expect(files).toContain("manifest.webmanifest");
    expect(files.some((file) => file.startsWith("tests/"))).toBe(false);
    expect(files).not.toContain("BACKLOG.md");
    expect(files.some((file) => file.startsWith("node_modules/"))).toBe(false);
  });
});
