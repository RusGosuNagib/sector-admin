import { test, expect } from "@playwright/test";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

test.describe("production build", () => {
  test("creates a deterministic dist with build metadata", async () => {
    const out = await mkdtemp(join(tmpdir(), "sector-dist-"));
    try {
      await run(process.execPath, ["scripts/build.mjs", "--out", out]);
      const build = JSON.parse(await readFile(join(out, "build.json"), "utf8"));
      expect(build.version).toBe(JSON.parse(await readFile("package.json", "utf8")).version);
      expect(build.files).toBeGreaterThan(50);
      expect(Object.keys(build.hashes)).toContain("index.html");
      expect(Object.keys(build.hashes)).toContain("assets/css/base.css");

      const sourceCss = await stat("assets/css/base.css");
      const builtCss = await stat(join(out, "assets/css/base.css"));
      expect(builtCss.size).toBeLessThan(sourceCss.size);

      const html = await readFile(join(out, "index.html"), "utf8");
      expect(html).toContain("assets/css/base.css");
      const manifest = await readFile(join(out, "manifest.webmanifest"), "utf8");
      expect(manifest).toContain("assets/img/icon-192.png");
    } finally {
      await rm(out, { recursive: true, force: true });
    }
  });
});
