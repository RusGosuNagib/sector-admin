#!/usr/bin/env node
import { readFile, readdir, stat } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const budgets = JSON.parse(await readFile(join(root, "budgets.json"), "utf8"));

async function sizeOfDirs(dirs, ext) {
  let total = 0;
  for (const dir of dirs) {
    for (const entry of await readdir(join(root, dir), { withFileTypes: true })) {
      if (entry.isDirectory()) continue;
      if (ext && extname(entry.name) !== ext) continue;
      total += (await stat(join(root, dir, entry.name))).size;
    }
  }
  return total;
}

const css = await sizeOfDirs(["assets/css"], ".css");
const js = await sizeOfDirs(["assets/js"], ".js");
const pages = (await readdir(root)).filter((name) => name.endsWith(".html")).length;
const issues = [];

if (css > budgets.cssBytes) issues.push(`CSS ${css} > ${budgets.cssBytes}`);
if (js > budgets.jsBytes) issues.push(`JS ${js} > ${budgets.jsBytes}`);
if (pages > budgets.htmlPages) issues.push(`HTML pages ${pages} > ${budgets.htmlPages}`);

if (issues.length) {
  console.error("budgets: over limit\n  " + issues.join("\n  "));
  process.exitCode = 1;
} else {
  console.log(`budgets: ok (CSS ${Math.round(css / 1024)} KB, JS ${Math.round(js / 1024)} KB, ${pages} pages)`);
}
