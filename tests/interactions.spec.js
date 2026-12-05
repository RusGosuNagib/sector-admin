import { test, expect } from "@playwright/test";

test.describe("overlays", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
  });

  test("settings drawer traps focus, locks scroll and returns focus", async ({ page }) => {
    const trigger = page.locator("[data-settings-open]").first();
    await trigger.click();

    const drawer = page.locator("#settings");
    await expect(drawer).toHaveAttribute("aria-hidden", "false");
    await expect(drawer).toHaveAttribute("role", "dialog");
    expect(await page.locator(".app").evaluate((el) => el.inert)).toBe(true);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    expect(await drawer.evaluate((el) => el.contains(document.activeElement))).toBe(true);

    for (let i = 0; i < 16; i += 1) {
      await page.keyboard.press("Tab");
      expect(await drawer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(drawer).toHaveAttribute("aria-hidden", "true");
    expect(await page.locator(".app").evaluate((el) => el.inert)).toBe(false);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
    expect(await trigger.evaluate((el) => el === document.activeElement)).toBe(true);
  });

  test("modal traps focus, closes on Escape and restores focus", async ({ page }) => {
    const trigger = page.locator('[data-modal-open="syncModal"]');
    await trigger.click();

    const modal = page.locator("#syncModal");
    await page.bringToFront();
    await expect(modal).toHaveClass(/is-open/);
    expect(await page.locator(".app").evaluate((el) => el.inert)).toBe(true);

    for (let i = 0; i < 12; i += 1) {
      await page.keyboard.press("Tab");
      await expect.poll(
        () => modal.evaluate((el) => el.contains(document.activeElement)),
        { timeout: 2000 }
      ).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(modal).not.toHaveClass(/is-open/);
    expect(await page.locator(".app").evaluate((el) => el.inert)).toBe(false);
    expect(await trigger.evaluate((el) => el === document.activeElement)).toBe(true);
  });

  test("modal confirm closes and shows a toast", async ({ page }) => {
    await page.locator('[data-modal-open="syncModal"]').click();
    await page.locator('#syncModal [data-modal-confirm]').click();

    await expect(page.locator("#syncModal")).not.toHaveClass(/is-open/);
    await expect(page.locator(".toast").last()).toContainText("Grid synced");
  });
});

test.describe("theme preferences", () => {
  test("accent switch persists after reload", async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
    await page.locator("[data-settings-open]").first().click();
    await page.locator('[data-accent-set="cyan"]').click();

    expect(await page.locator("html").getAttribute("data-accent")).toBe("cyan");
    await page.reload({ waitUntil: "networkidle" });
    expect(await page.locator("html").getAttribute("data-accent")).toBe("cyan");
  });
});

test.describe("dashboard interactions", () => {
  test("throughput range switches dataset", async ({ page }) => {
    await page.goto("/index.html", { waitUntil: "networkidle" });
    await page.locator("[data-range='7d']").click();
    await expect(page.locator("#throughputChart")).toHaveAttribute("data-set", "throughput-7d");
    await expect(page.locator("[data-range='7d']")).toHaveClass(/is-active/);
  });

  test("mobile sidebar opens and closes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/index.html", { waitUntil: "networkidle" });

    await page.locator("[data-sidebar-toggle]").click();
    expect(await page.evaluate(() => document.body.classList.contains("sidebar-open"))).toBe(true);

    await page.locator(".sidebar-backdrop").click({ position: { x: 360, y: 400 } });
    expect(await page.evaluate(() => document.body.classList.contains("sidebar-open"))).toBe(false);
  });
});

test.describe("data table", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/tables.html", { waitUntil: "networkidle" });
  });

  test("search, status filter, sorting, selection and pagination", async ({ page }) => {
    const visibleRows = page.locator("table[data-table] tbody tr:visible");

    await expect(visibleRows).toHaveCount(8);
    await page.fill("[data-table-search]", "hayashi");
    await expect(visibleRows).toHaveCount(1);

    await page.fill("[data-table-search]", "");
    await page.selectOption("[data-table-filter]", "pending");
    await expect(visibleRows).toHaveCount(2);

    await page.selectOption("[data-table-filter]", "all");
    const amountHeader = page.locator('th[data-sort="amount"]');
    await amountHeader.click();
    await expect(amountHeader).toHaveAttribute("aria-sort", "ascending");
    await expect(visibleRows.first()).toHaveAttribute("data-amount", "3900");

    await amountHeader.click();
    await expect(amountHeader).toHaveAttribute("aria-sort", "descending");
    await expect(visibleRows.first()).toHaveAttribute("data-amount", "41700");

    await visibleRows.first().locator(".check__box").click();
    await expect(page.locator("[data-bulk]")).toHaveClass(/is-visible/);
    await page.locator("[data-bulk-clear]").click();
    await expect(page.locator("[data-bulk]")).not.toHaveClass(/is-visible/);

    await page.locator('[data-table-pager] [data-page="2"]').click();
    await expect(visibleRows).toHaveCount(4);
  });
});

test.describe("forms", () => {
  test("required fields expose errors and clear them on input", async ({ page }) => {
    await page.goto("/forms.html", { waitUntil: "networkidle" });

    await page.fill("#fFirst", "");
    await page.locator('button[type="submit"]').click();

    const input = page.locator("#fFirst");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    const describedBy = await input.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    await expect(page.locator(`#${describedBy}`)).toBeVisible();
    await expect(page.locator(".toast").last()).toContainText("Validation failed");

    await page.fill("#fFirst", "KAI");
    expect(await input.getAttribute("aria-invalid")).toBeNull();
    await page.locator('button[type="submit"]').click();
    await expect(page.locator(".toast").last()).toContainText("Record stored");
  });
});

test.describe("tabs", () => {
  test("ARIA tabs support click and arrow keys", async ({ page }) => {
    await page.goto("/components.html", { waitUntil: "networkidle" });

    const group = page.locator(".tabs[data-tabs]");
    await expect(group).toHaveAttribute("role", "tablist");

    const overview = page.locator('[data-tab="tab-overview"]');
    const specs = page.locator('[data-tab="tab-specs"]');
    await expect(overview).toHaveAttribute("aria-controls", "panel-tab-overview");
    await expect(page.locator('[data-tab-panel="tab-overview"]')).toHaveAttribute("role", "tabpanel");

    await overview.focus();
    await page.keyboard.press("ArrowRight");
    await expect(specs).toHaveAttribute("aria-selected", "true");
    expect(await specs.evaluate((el) => el === document.activeElement)).toBe(true);

    await page.keyboard.press("Home");
    await expect(overview).toHaveAttribute("aria-selected", "true");
  });
});

test.describe("visual kit", () => {
  test("palette copy, tabs, pagination and matrix toggles work", async ({ page }) => {
    await page.goto("/elements.html", { waitUntil: "networkidle" });

    await page.locator(".palette-card").first().click();
    await expect(page.locator(".toast").last()).toContainText(/Cop/);

    const newsTab = page.locator(".news-tabs button").nth(2);
    await newsTab.click();
    await expect(newsTab).toHaveAttribute("aria-pressed", "true");

    await page.locator(".media-tabs button").nth(2).click();
    await expect(page.locator(".media-tabs button").nth(2)).toHaveAttribute("aria-pressed", "true");

    await page.locator("[data-media-next]").click();
    await expect(page.locator(".media-pages .is-active")).toHaveText("PAGE / 02");

    const platform = page.locator(".matrix__platforms button").nth(2);
    await platform.click();
    await expect(platform).toHaveClass(/is-active/);

    await page.locator("[data-replay-fx]").click();
    await expect(page.locator(".toast").last()).toContainText("FX replayed");
  });
});

test.describe("auth", () => {
  test("demo login redirects to dashboard", async ({ page }) => {
    await page.goto("/login.html", { waitUntil: "networkidle" });
    await page.locator('button[type="submit"]').click();
    await page.waitForURL("**/index.html");
    await expect(page).toHaveURL(/\/index\.html$/);
  });
});
