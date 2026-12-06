#!/usr/bin/env node
/* Basic repository security checks for CI. */

import { readFile, readdir } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const issues = [];
const headers = await readFile(join(root, "_headers"), "utf8");
const vercel = await readFile(join(root, "vercel.json"), "utf8");
const securityTxt = await readFile(join(root, ".well-known/security.txt"), "utf8").catch(() => "");

for (const [name, body] of [["_headers", headers], ["vercel.json", vercel]]) {
  if (!body.includes("Content-Security-Policy")) issues.push(name + ": missing CSP");
  if (/unsafe-inline|unsafe-eval/.test(body)) issues.push(name + ": unsafe CSP directive");
  if (!body.includes("X-Content-Type-Options")) issues.push(name + ": missing nosniff");
  if (!body.includes("frame-ancestors 'none'")) issues.push(name + ": missing frame-ancestors");
}

if (!securityTxt.includes("Contact:")) issues.push("security.txt: missing Contact");
if (!/Expires: \d{4}-\d{2}-\d{2}/.test(securityTxt)) issues.push("security.txt: missing Expires");

async function walk(dir, files = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (["node_modules", "dist", ".git", "test-results", "playwright-report"].includes(entry.name)) continue;
      await walk(join(dir, entry.name), files);
    } else if ([".html", ".js", ".mjs"].includes(extname(entry.name))) {
      files.push(join(dir, entry.name));
    }
  }
  return files;
}

for (const file of await walk(root)) {
  const rel = file.slice(root.length);
  const body = await readFile(file, "utf8");
  if (/\sstyle="/.test(body) && extname(file) === ".html") issues.push(rel + ": inline style attribute");
  if (/\son(click|error|load|submit)=/i.test(body) && extname(file) === ".html") issues.push(rel + ": inline event handler");
}

if (issues.length) {
  console.error("security-check: " + issues.length + " issue(s)");
  for (const issue of issues) console.error("  " + issue);
  process.exitCode = 1;
} else {
  console.log("security-check: clean");
}
