#!/usr/bin/env node
/**
 * Prunes test-only artifacts from packages/svelte/dist after svelte-package.
 *
 * @sveltejs/package has no ignore/exclude mechanism — its `scan()` walks the
 * whole input tree and copies everything, so `*.test.*` files, `__`-prefixed
 * test harnesses, and testUtils would otherwise ship in dist. They are inert
 * (never imported by the public API, so tree-shaking and bundlers ignore
 * them), but keeping dist clean matches the React/Vue adapters, whose bundlers
 * only emit what the entry actually imports.
 *
 * Run from the svelte package build:
 *   svelte-package -i src -o dist && node ../../scripts/prune-svelte-dist.mjs
 */
import { readdirSync, rmSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "packages/svelte/dist");

/** True for test-only file names (matched against the basename). */
function isTestArtifact(name) {
  return (
    name.endsWith(".test.js") ||
    name.endsWith(".test.d.ts") ||
    name.startsWith("__") ||
    name === "testUtils.js" ||
    name === "testUtils.d.ts"
  );
}

/** Recursively delete test artifacts under `dir`; returns how many were removed. */
function prune(dir) {
  let removed = 0;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      removed += prune(full);
    } else if (isTestArtifact(entry)) {
      rmSync(full);
      removed += 1;
      console.log(`prune-svelte-dist: removed ${full.slice(root.length + 1)}`);
    }
  }
  return removed;
}

let exists = true;
try {
  statSync(dist);
} catch {
  exists = false;
}

if (!exists) {
  console.error(
    "prune-svelte-dist: packages/svelte/dist not found — run svelte-package first."
  );
  process.exit(1);
}

const removed = prune(dist);
console.log(`prune-svelte-dist: removed ${removed} test artifact(s) from dist.`);