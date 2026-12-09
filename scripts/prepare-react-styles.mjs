#!/usr/bin/env node
/**
 * Generates packages/react/styles.css:
 *   @sector-ui/tokens (tokens.css) + @sector-ui/styles bundle
 *   WITHOUT @font-face blocks (fonts stay in @sector-ui/styles;
 *   consumers import @sector-ui/styles separately if needed).
 *
 * Run from the react package build:  node ../../scripts/prepare-react-styles.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const tokensPath = resolve(root, "packages/tokens/src/tokens.css");
const stylesPath = resolve(root, "packages/styles/dist/styles.css");
const outPath = resolve(root, "packages/react/styles.css");

const tokens = readFileSync(tokensPath, "utf8");
let styles;
try {
  styles = readFileSync(stylesPath, "utf8");
} catch {
  throw new Error(
    "prepare-react-styles: missing packages/styles/dist/styles.css — " +
      "build @sector-ui/styles first (pnpm --filter @sector-ui/styles build, " +
      "or use `pnpm -r build` which orders workspace deps)."
  );
}

// Strip @font-face blocks (they reference ./fonts/ which lives in @sector-ui/styles).
const before = styles;
styles = styles.replace(/@font-face\s*\{[^}]*\}/g, "");
if (before === styles) {
  throw new Error("prepare-react-styles: no @font-face blocks found to strip");
}

const header = `/* ============================================================
   Sector UI :: React bundle (generated — do not edit by hand)
   tokens.css + @sector-ui/styles (fonts excluded).
   Regenerate: pnpm --filter sector-ui-react build
   ============================================================ */\n\n`;

writeFileSync(outPath, header + tokens.trimEnd() + "\n\n" + styles.trimEnd() + "\n", "utf8");
console.log(`prepare-react-styles: wrote ${outPath}`);
