#!/usr/bin/env node
/* Build a self-contained dist/ folder (no bundler required). */

import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const out = outIndex === -1 ? join(root, "dist") : args[outIndex + 1];

const RUNTIME_EXT = new Set([".html", ".css", ".js", ".svg", ".png", ".woff2", ".txt", ".xml", ".webmanifest", ".json"]);
const COPY_ROOT = ["_headers", "vercel.json", "robots.txt", "sitemap.xml", "manifest.webmanifest"];

async function walk(dir, files = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (["node_modules", "dist", "tests", "scripts", ".git", "test-results", "playwright-report", "blob-report", "examples"].includes(entry.name)) continue;
      await walk(join(dir, entry.name), files);
    } else if (RUNTIME_EXT.has(extname(entry.name))) {
      files.push(join(dir, entry.name));
    }
  }
  return files;
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,])\s*/g, "$1")
    .trim();
}

function minifyJs(js) {
  // conservative: remove full-line comments only
  return js.split("\n").filter((line) => !/^\s*\/\//.test(line)).join("\n");
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const files = await walk(root);
const hashes = {};

for (const file of files) {
  const rel = relative(root, file);
  if (rel === "package.json" || rel === "package-lock.json" || rel === "BACKLOG.md") continue;
  const target = join(out, rel);
  await mkdir(join(target, ".."), { recursive: true });
  let body = await readFile(file);
  if (extname(file) === ".css") body = Buffer.from(minifyCss(body.toString("utf8")));
  else if (extname(file) === ".js") body = Buffer.from(minifyJs(body.toString("utf8")));
  await writeFile(target, body);
  hashes[rel] = createHash("sha256").update(body).digest("hex").slice(0, 16);
}

for (const file of COPY_ROOT) {
  try {
    await mkdir(join(out, file, ".."), { recursive: true });
    await cp(join(root, file), join(out, file));
  } catch { /* optional deployment file */ }
}

const pkg = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
const info = {
  name: pkg.name,
  version: pkg.version,
  builtAt: new Date().toISOString(),
  files: Object.keys(hashes).length,
  hashes
};
await writeFile(join(out, "build.json"), JSON.stringify(info, null, 2) + "\n");
await writeFile(join(out, ".nojekyll"), "");

const total = (await Promise.all(Object.keys(hashes).map(async (rel) => (await stat(join(out, rel))).size))).reduce((a, b) => a + b, 0);
console.log(`build: ${info.files} files, ${Math.round(total / 1024)} KB, version ${info.version} -> ${out}`);
