#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const pkg = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
const brand = JSON.parse(await readFile(join(root, "brand.json"), "utf8"));
const config = await readFile(join(root, "assets/js/config.js"), "utf8");
const shell = await readFile(join(root, "assets/js/shell.js"), "utf8");

const versions = {
  package: pkg.version,
  brand: brand.version,
  config: (config.match(/version:\s*"([^"]+)"/) || [])[1],
  shell: (shell.match(/var VERSION = "([^"]+)"/) || [])[1]
};

const unique = [...new Set(Object.values(versions))];
if (unique.length !== 1) {
  console.error("version mismatch: " + JSON.stringify(versions));
  process.exitCode = 1;
} else {
  console.log("release: version " + unique[0] + " is in sync");
}
