import { test, expect } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";

test("every shipped page is linked from a page index or navigation", async () => {
  const root = new URL("../", import.meta.url);
  const files = (await readdir(root)).filter((name) => name.endsWith(".html"));
  const index = await readFile(new URL("pages.html", root), "utf8");
  const shell = await readFile(new URL("assets/js/shell.js", root), "utf8");
  const links = index + "\n" + shell;

  for (const file of files) {
    const base = file.replace(/\.html$/, "");
    expect(links, `${file} must be linked from pages.html or sidebar`).toMatch(
      new RegExp(`href="${base}\\.html(?:[?"#]|")`)
    );
  }
});
