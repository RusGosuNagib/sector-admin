import { test, expect } from "@playwright/test";

test.describe("mount lifecycle", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
  });

  test("mounts, unmounts and re-mounts a dynamic chart without duplicates", async ({ page }) => {
    const result = await page.evaluate(async () => {
      const host = document.createElement("section");
      host.id = "dynamicHost";
      host.innerHTML = '<div class="chart-box chart-box--sm"><canvas data-chart="line" data-set="throughput-24h" aria-label="Dynamic chart"></canvas></div>';
      document.querySelector("main").appendChild(host);

      let mounted = 0;
      let destroyed = 0;
      host.addEventListener("sector:mounted", () => { mounted += 1; });
      host.addEventListener("sector:destroyed", () => { destroyed += 1; });

      window.Sector.mount(host);
      window.Sector.mount(host);
      await new Promise((resolve) => setTimeout(resolve, 100));

      const canvas = host.querySelector("canvas");
      const first = {
        init: canvas.__cpInit,
        tools: host.querySelectorAll(".chart-tools").length,
        tables: host.querySelectorAll("table.sr-only").length
      };

      window.Sector.unmount(host);
      const removed = {
        init: canvas.__cpInit,
        tools: host.querySelectorAll(".chart-tools").length,
        tables: host.querySelectorAll("table.sr-only").length
      };

      window.Sector.mount(host);
      await new Promise((resolve) => setTimeout(resolve, 100));

      return {
        first,
        removed,
        remounted: {
          init: canvas.__cpInit,
          tools: host.querySelectorAll(".chart-tools").length
        },
        mounted,
        destroyed
      };
    });

    expect(result.first).toEqual({ init: true, tools: 1, tables: 1 });
    expect(result.removed).toEqual({ init: false, tools: 0, tables: 0 });
    expect(result.remounted).toEqual({ init: true, tools: 1 });
    expect(result.mounted).toBe(3);
    expect(result.destroyed).toBe(1);
  });

  test("initializes a dynamically added form exactly once", async ({ page }) => {
    const result = await page.evaluate(async () => {
      const form = document.createElement("form");
      form.id = "dynamicForm";
      form.setAttribute("data-validate", "");
      form.setAttribute("novalidate", "");
      form.innerHTML = '<div class="field"><label class="field__label" for="dynamicName">Name</label><input class="input" id="dynamicName" required><span class="field__error">Required</span></div><button type="submit">Save</button>';
      document.querySelector("main").appendChild(form);

      window.Sector.mount(form);
      window.Sector.mount(form);
      form.querySelector("button").click();

      return {
        invalid: form.querySelector("#dynamicName").getAttribute("aria-invalid"),
        errors: form.querySelectorAll(".field__error").length,
        initialised: form.__cpFormsInit
      };
    });

    expect(result.invalid).toBe("true");
    expect(result.errors).toBe(1);
    expect(result.initialised).toBe(true);
  });
});
