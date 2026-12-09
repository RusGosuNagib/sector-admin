#!/usr/bin/env node
/* Flattens src/styles.css (resolves @import, rewrites font URLs)
   into a single distributable dist/styles.css. */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const pkgDir = dirname(fileURLToPath(import.meta.url));
const srcDir = join(pkgDir, "src");

function flatten(file, seen = new Set()) {
  const abs = resolve(file);
  if (seen.has(abs)) return "";
  seen.add(abs);
  const css = readFileSync(abs, "utf8");
  return css.replace(/@import\s+"([^"]+)"\s*;/g, (_, spec) => {
    if (!spec.startsWith(".")) {
      throw new Error(`[build] unexpected bare @import "${spec}" in ${file}`);
    }
    return flatten(resolve(dirname(abs), spec), seen);
  });
}

let out = flatten(join(srcDir, "styles.css"));

// fonts move from src/../fonts to package-root ./fonts in the bundle
out = out.replaceAll('url("../fonts/', 'url("./fonts/');

if (out.includes("@import")) {
  throw new Error("[build] unresolved @import in output");
}

mkdirSync(join(pkgDir, "dist"), { recursive: true });
writeFileSync(join(pkgDir, "dist", "styles.css"), out);
console.log(`[styles] dist/styles.css written (${Math.round(out.length / 1024)} kB).`);