#!/usr/bin/env node
/*
 * Content lint: catches third-party IP/brand strings and non-.example demo
 * domains before they reach a public build. Run with `npm run lint:content`.
 */

import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const args = process.argv.slice(2);
const rootIndex = args.indexOf("--root");
const root = rootIndex === -1 ? projectRoot : args[rootIndex + 1];

const EXTENSIONS = new Set([".html", ".js", ".css", ".md"]);
const SKIP_DIRS = new Set([
  ".git",
  "node_modules",
  "test-results",
  "playwright-report",
  "blob-report",
  "assets/fonts",
  "tests"
]);
const SKIP_FILES = new Set(["BACKLOG.md", "package-lock.json"]);

const RULES = [
  ["Night City", /\bNight\s+City\b/i],
  ["Arasaka", /\bArasaka\b/i],
  ["Militech", /\bMilitech\b/i],
  ["Kang Tao", /\bKang\s+Tao\b/i],
  ["Cyberpunk 2077", /\bCyberpunk\s+2077\b/i],
  ["2077", /\b2077\b/],
  ["AdminLTE", /\bAdminLTE\b/i],
  ["Delamain", /\bDelamain\b/i],
  ["Netwatch", /\bNetwatch\b/i],
  ["Trauma Team", /\bTrauma\s+Team\b/i],
  ["Biotechnica", /\bBiotechnica\b/i],
  ["SovOil", /\bSovOil\b/i],
  ["Petrochem", /\bPetrochem\b/i],
  ["Dynalar", /\bDynalar\b/i],
  ["Zetatech", /\bZetatech\b/i],
  ["Raven Microcybernetics", /\bRaven\s+Microcybernetics\b/i],
  ["NCPD", /\bNCPD\b/],
  ["MaxTac", /\bMaxTac\b/i],
  ["Braindance", /\bBraindance\b/i],
  ["Afterlife", /\bAfterlife\b/i],
  ["Johnny Silverhand", /\bJohnny\s+Silverhand\b/i],
  ["Jackie Welles", /\bJackie\s+Welles\b/i],
  ["Judy Alvarez", /\bJudy\s+Alvarez\b/i],
  ["Panam Palmer", /\bPanam\s+Palmer\b/i],
  ["Adam Smasher", /\bAdam\s+Smasher\b/i],
  ["Saburo Arasaka", /\bSaburo\s+Arasaka\b/i],
  ["CD Projekt", /\bCD\s*Projekt\b/i],
  ["R. Talsorian", /\bR\.?\s*Talsorian\b/i]
].map(([name, pattern]) => ({ name, pattern }));

const EMAIL = /[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;

async function walk(dir, files = []) {
  const entries = await readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      await walk(join(dir, entry.name), files);
      continue;
    }

    if (SKIP_FILES.has(entry.name)) continue;
    if (!EXTENSIONS.has(extname(entry.name))) continue;
    files.push(join(dir, entry.name));
  }

  return files;
}

function lineAt(text, index) {
  return text.slice(0, index).split("\n").length;
}

const issues = [];
const files = await walk(root);

for (const file of files) {
  const text = await readFile(file, "utf8");
  const name = relative(root, file) || file;

  for (const rule of RULES) {
    const match = rule.pattern.exec(text);
    if (match) {
      issues.push(`${name}:${lineAt(text, match.index)} forbidden brand string "${rule.name}"`);
    }
  }

  for (const match of text.matchAll(EMAIL)) {
    const domain = match[1].toLowerCase();
    if (!domain.endsWith(".example")) {
      issues.push(`${name}:${lineAt(text, match.index)} demo email "${match[0]}" must use a .example domain`);
    }
  }
}

if (issues.length) {
  console.error(`content-lint: ${issues.length} issue(s)`);
  for (const issue of issues) console.error(`  ${issue}`);
  process.exitCode = 1;
} else {
  console.log(`content-lint: clean (${files.length} files, ${RULES.length} brand rules)`);
}
