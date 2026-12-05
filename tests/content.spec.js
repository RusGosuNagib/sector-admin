import { test, expect } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const script = fileURLToPath(new URL("../scripts/check-content.mjs", import.meta.url));

function run(args = []) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [script, ...args], { cwd: projectRoot });
    let output = "";

    child.stdout.on("data", (chunk) => { output += chunk; });
    child.stderr.on("data", (chunk) => { output += chunk; });
    child.on("close", (code) => resolve({ code, output }));
  });
}

async function fixture(html) {
  const dir = await mkdtemp(join(tmpdir(), "sector-content-"));
  await mkdir(join(dir, "assets", "js"), { recursive: true });
  await writeFile(join(dir, "index.html"), html, "utf8");
  await writeFile(join(dir, "README.md"), "# Fixture\n", "utf8");
  return dir;
}

test.describe("content lint", () => {
  test("the shipped project is clean", async () => {
    const result = await run();
    expect(result.code).toBe(0);
    expect(result.output).toContain("content-lint: clean");
  });

  test("fails when a forbidden brand string is added", async () => {
    const dir = await fixture("<p>Arasaka secure relay</p>");

    try {
      const result = await run(["--root", dir]);
      expect(result.code).toBe(1);
      expect(result.output).toContain("forbidden brand string \"Arasaka\"");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  test("fails when a demo email does not use .example", async () => {
    const dir = await fixture('<a href="mailto:ops@night-city.com">contact</a>');

    try {
      const result = await run(["--root", dir]);
      expect(result.code).toBe(1);
      expect(result.output).toContain("must use a .example domain");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  test("accepts clean demo content with .example domains", async () => {
    const dir = await fixture('<a href="mailto:ops@sector-ui.example">contact</a><p>Operator dashboard</p>');

    try {
      const result = await run(["--root", dir]);
      expect(result.code).toBe(0);
      expect(result.output).toContain("content-lint: clean");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
