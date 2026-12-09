#!/usr/bin/env node
/* ============================================================
   extract-icons.mjs
   Generates packages/icons/src/icons.ts from the template icon
   sprite (assets/js/icons.js) — single source of icon geometry.
   Re-runnable: `npm run icons:extract`.
   ============================================================ */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(join(root, "assets", "js", "icons.js"), "utf8");

const marker = "var PATHS = {";
const start = source.indexOf(marker);
if (start === -1) {
  console.error("[extract-icons] ASSERTION FAILED: PATHS object not found");
  process.exit(1);
}

let depth = 0;
let i = source.indexOf("{", start);
const objStart = i;
for (; i < source.length; i++) {
  if (source[i] === "{") depth++;
  else if (source[i] === "}") {
    depth--;
    if (depth === 0) break;
  }
}
if (depth !== 0) {
  console.error("[extract-icons] ASSERTION FAILED: unbalanced braces");
  process.exit(1);
}

// Evaluate the object literal in a sandboxed function (trusted repo code).
const PATHS = new Function(`return (${source.slice(objStart, i + 1)});`)();
const names = Object.keys(PATHS);
if (names.length < 50) {
  console.error(`[extract-icons] ASSERTION FAILED: expected 50+ icons, got ${names.length}`);
  process.exit(1);
}

const escaped = names.map((name) => {
  const key = /^[a-z][a-z0-9]*$/.test(name) ? name : `'${name}'`;
  return `  ${key}: ${JSON.stringify(PATHS[name])}`;
});

const out = `/* ============================================================
   Sector UI :: icon geometry
   AUTO-GENERATED from assets/js/icons.js — do not edit by hand.
   Run: npm run icons:extract
   Geometry follows the Feather / Lucide visual language (MIT).
   ============================================================ */

/** Raw inner-SVG markup for each icon (24x24 viewBox, stroke-based). */
export const ICON_PATHS = {
${escaped.join(",\n")}
} as const;

/** Union of available icon names. */
export type IconName = keyof typeof ICON_PATHS;

/** All icon names. */
export const ICON_NAMES = Object.keys(ICON_PATHS) as IconName[];

/** Shared SVG attributes used by the template sprite renderer. */
export const ICON_SVG_ATTRS = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "1.7",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Returns the inner-SVG markup for an icon. */
export function iconSvg(name: IconName): string {
  return ICON_PATHS[name];
}
`;

const outDir = join(root, "packages", "icons", "src");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "icons.ts"), out);
console.log(`[extract-icons] wrote packages/icons/src/icons.ts (${names.length} icons).`);