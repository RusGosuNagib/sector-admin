import { test, expect } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";

test("every README screenshot exists and every screenshot is referenced", async () => {
  const root = new URL("../", import.meta.url);
  const readme = await readFile(new URL("README.md", root), "utf8");
  const referenced = [...readme.matchAll(/src="(docs\/screenshots\/[^"]+)"/g)].map((m) => m[1]);
  const onDisk = (await readdir(new URL("docs/screenshots/", root)))
    .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))
    .map((name) => `docs/screenshots/${name}`);

  expect(referenced.length).toBeGreaterThan(0);
  for (const path of referenced) {
    await expect(readFile(new URL(path, root))).resolves.toBeTruthy();
  }
  for (const path of onDisk) {
    expect(referenced, `${path} is not used in README`).toContain(path);
  }
});
