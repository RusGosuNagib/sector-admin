import { test, expect } from "@playwright/test";
import { trackErrors } from "./helpers.js";

async function open(page, options = {}) {
  await page.addInitScript(({ accept }) => {
    localStorage.setItem("sector.prefs", JSON.stringify({ theme: "dark" }));
    if (accept) localStorage.setItem("sector.c2.cookie", "accepted");
  }, { accept: options.accept !== false });
  await page.goto("/components-2.html", { waitUntil: "networkidle" });
}

test.describe("components 2 form controls", () => {
  test("filters and selects an operator in the combobox", async ({ page }) => {
    await open(page);
    const input = page.locator("[data-combo-input]");
    await input.click();
    await input.fill("okada");
    await expect(page.locator(".c2-combo__option")).toHaveCount(1);
    await page.keyboard.press("Enter");
    await expect(input).toHaveValue("M. OKADA");
    await expect(page.locator("[data-combo-value]")).toHaveText("Selected: M. OKADA");
  });

  test("adds and removes tags", async ({ page }) => {
    await open(page);
    const input = page.locator("[data-tags-input]");
    const chips = page.locator("[data-tags-chips] .c2-tag");
    await expect(chips).toHaveCount(2);
    await input.fill("demolition");
    await input.press("Enter");
    await expect(chips).toHaveCount(3);
    await expect(page.locator("[data-tags-value]")).toHaveText("3 selected");
    await page.getByRole("button", { name: "Remove DEMOLITION" }).click();
    await expect(chips).toHaveCount(2);
  });

  test("picks a single date and a date range", async ({ page }) => {
    await open(page);

    await page.locator("[data-date-toggle]").click();
    await expect(page.locator("[data-date-cal]")).toBeVisible();
    await page.locator("[data-date-cal] .c2-cal__day").nth(10).click();
    await expect(page.locator("[data-date-input]")).not.toHaveValue("");
    await expect(page.locator("[data-date-cal]")).toBeHidden();

    await page.locator("[data-range-toggle]").click();
    const days = page.locator("[data-range-cal] .c2-cal__day");
    await days.nth(5).click();
    await expect(page.locator("[data-range-cal]")).toBeVisible();
    await days.nth(12).click();
    await expect(page.locator("[data-range-start]")).not.toHaveValue("");
    await expect(page.locator("[data-range-end]")).not.toHaveValue("");
    await expect(page.locator("[data-range-cal]")).toBeHidden();
  });

  test("keeps inputs, masks and meters in sync", async ({ page }) => {
    await open(page);

    await page.locator("[data-range-input]").fill("77");
    await expect(page.locator("[data-range-out]")).toHaveText("77%");

    await page.locator("[data-stepper] [data-step='1']").click();
    await expect(page.locator("[data-step-input]")).toHaveValue("5");
    await expect(page.locator("[data-step-out]")).toHaveText("Squad of 5 operators");

    await page.locator("[data-phone]").fill("5550100199");
    await expect(page.locator("[data-phone]")).toHaveValue("(555) 010-0199");

    const otp = page.locator("[data-otp] input");
    for (let i = 0; i < 6; i += 1) await otp.nth(i).fill(String(i + 1));
    await expect(page.locator("[data-otp-out]")).toHaveText("Token complete: 123456");

    await page.locator("[data-pw]").fill("Sup3rSecret!2026");
    await expect(page.locator("[data-pw-text]")).toHaveText("Strength: strong");

    await page.locator("[data-rating-value='4']").click();
    await expect(page.locator("[data-rating-out]")).toHaveText("4 of 5 stars");
  });

  test("edits rich text, draws a signature and applies a crop", async ({ page }) => {
    await open(page);

    const editor = page.locator("[data-rte-area]");
    await editor.fill("Hold the perimeter until sunrise");
    await expect(page.locator("[data-rte-count]")).toContainText("5 words");

    const canvas = page.locator("[data-sig]");
    await canvas.scrollIntoViewIfNeeded();
    const box = await canvas.boundingBox();
    await page.mouse.move(box.x + 40, box.y + 60);
    await page.mouse.down();
    await page.mouse.move(box.x + 140, box.y + 110, { steps: 6 });
    await page.mouse.up();
    await expect(page.locator("[data-sig-status]")).toHaveText("Signature captured");
    await page.locator("[data-sig-clear]").click();
    await expect(page.locator("[data-sig-status]")).toHaveText("Awaiting signature");

    await page.locator("[data-crop-apply]").click();
    const output = page.locator("[data-crop-out]");
    await expect(output).toBeVisible();
    await expect(output).toHaveAttribute("src", /^data:image\/png;base64,/);
  });
});

test.describe("components 2 navigation and overlays", () => {
  test("expands the tree, opens submenus, completes the wizard and cycles slides", async ({ page }) => {
    await open(page);

    await page.locator("[data-tree] [data-tree-row]").nth(2).click();
    await expect(page.locator("[data-tree-status]")).toHaveText("3 branches expanded");

    await page.locator("[data-menu-toggle]").click();
    await expect(page.locator("[data-menu-panel]")).toBeVisible();
    await page.locator("[data-submenu-toggle]").click();
    await expect(page.locator("[data-submenu-panel]")).toBeVisible();
    await page.locator("[data-submenu-panel] [data-menu-item]").first().click();
    await expect(page.locator("[data-menu-panel]")).toBeHidden();

    await page.locator("[data-wizard-name]").fill("NIGHTJAR");
    await page.locator("[data-wizard-next]").click();
    await expect(page.locator("[data-wizard-status]")).toHaveText("Step 2 of 3");
    await page.locator("[data-wizard-next]").click();
    await expect(page.locator("[data-wizard-status]")).toHaveText("Step 3 of 3");
    await expect(page.locator("[data-wizard-summary]")).toContainText("NIGHTJAR");

    await page.locator("[data-carousel-next]").click();
    await expect(page.locator(".c2-carousel__slide.is-active h3")).toHaveText("Operator first");
  });

  test("opens and closes popover, context menu, sheet and lightbox", async ({ page }) => {
    await open(page);

    await page.locator("[data-popover-toggle]").click();
    await expect(page.locator("[data-popover-panel]")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-popover-panel]")).toBeHidden();

    await page.locator("[data-context-zone]").click({ button: "right" });
    await expect(page.locator("[data-context-menu]")).toBeVisible();
    await page.locator("[data-context-item]").first().click();
    await expect(page.locator("[data-context-out]")).toHaveText("Inspect node");

    await page.locator("[data-sheet-open]").click();
    await expect(page.locator("[data-sheet]")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-sheet]")).toBeHidden();

    await page.locator("[data-lightbox='1']").click();
    await expect(page.locator("[data-lightbox-root]")).toBeVisible();
    await page.locator("[data-lightbox-next]").click();
    await expect(page.locator("[data-lightbox-cap]")).toContainText("3 / 3");
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-lightbox-root]")).toBeHidden();
  });
});

test.describe("components 2 data tools", () => {
  test("toggles tree rows, groups and inline edits", async ({ page }) => {
    await open(page);

    await page.locator("[data-row-id='s1'] [data-tree-table-toggle]").click();
    await expect(page.locator("[data-parent='s1']").first()).toBeHidden();
    await page.locator("[data-row-id='s1'] [data-tree-table-toggle]").click();
    await expect(page.locator("[data-parent='s1']").first()).toBeVisible();

    await page.locator("[data-group-head='degraded'] [data-group-toggle]").click();
    await expect(page.locator("[data-group='degraded']")).toBeHidden();

    const cell = page.locator("[data-inline]").first();
    await cell.click();
    await page.locator(".c2-inline-input").fill("SECTOR 09");
    await page.locator(".c2-inline-input").press("Enter");
    await expect(cell).toHaveText("SECTOR 09");
    await expect(page.locator("[data-inline-out]")).toContainText("SECTOR 09");
  });

  test("virtualizes, lazy-loads, filters and resizes panes", async ({ page }) => {
    await open(page);

    const list = page.locator("[data-vlist]");
    await list.evaluate((el) => {
      el.scrollTop = 3600;
      el.dispatchEvent(new Event("scroll"));
    });
    await expect(page.locator("[data-vlist-status]")).not.toContainText("rows 1–");

    const feed = page.locator("[data-infinite]");
    await expect(page.locator("[data-infinite-status]")).toHaveText("12 records loaded");
    await feed.evaluate((el) => {
      el.scrollTop = el.scrollHeight;
      el.dispatchEvent(new Event("scroll"));
    });
    await expect(page.locator("[data-infinite-status]")).toHaveText("24 records loaded");

    await expect(page.locator("[data-filter-count]")).toHaveText("3 of 5 records match");
    await page.locator("[data-filter-add]").click();
    await page.locator(".c2-filter-row").last().locator("input").fill("VOSS");
    await page.locator("[data-filter-apply]").click();
    await expect(page.locator("[data-filter-count]")).toHaveText("1 of 5 records match");

    const handle = page.locator("[data-split-handle]");
    await handle.focus();
    await page.keyboard.press("ArrowRight");
    await expect(handle).toHaveAttribute("aria-valuenow", "55");
  });

  test("resizes a table column with the pointer", async ({ page }) => {
    await open(page);
    const handle = page.locator("[data-col-resize]").first();
    await handle.scrollIntoViewIfNeeded();
    const box = await handle.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2, { steps: 4 });
    await page.mouse.up();
    await expect(page.locator("[data-resize-out]")).toContainText("Column width");
  });
});

test.describe("components 2 system extras", () => {
  test("runs the tour and remembers the cookie choice", async ({ page }) => {
    await open(page, { accept: false });
    await expect(page.locator("[data-cookie]")).toBeVisible();

    await page.locator("[data-tour-start2]").click();
    await expect(page.locator("[data-tour]")).toBeVisible();
    await expect(page.locator("[data-tour-step]")).toHaveText("STEP 1 / 3");
    await page.locator("[data-tour-next]").click();
    await expect(page.locator("[data-tour-step]")).toHaveText("STEP 2 / 3");
    await page.locator("[data-tour-skip]").click();
    await expect(page.locator("[data-tour]")).toBeHidden();

    await page.locator("[data-cookie-accept]").click();
    await expect(page.locator("[data-cookie]")).toBeHidden();
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("[data-cookie]")).toBeHidden();
  });

  test("chats, pans the map and plays the canvas feed", async ({ page }) => {
    await open(page);
    const errors = trackErrors(page);

    await page.locator("[data-comment-input]").fill("Sweep confirmed at 04:00.");
    await page.locator("[data-comment-form] button[type=\"submit\"]").click();
    await expect(page.locator("[data-comment-list] li")).toHaveCount(3);

    await page.locator("[data-chat-toggle]").click();
    await page.locator("[data-chat-input]").fill("status?");
    await page.locator("[data-chat-form]").press("Enter");
    await expect(page.locator(".c2-chat__msg")).toHaveCount(3);
    await expect(page.locator(".c2-chat__msg--bot").last()).toContainText("All systems nominal");

    await page.locator("[data-map]").scrollIntoViewIfNeeded();
    await page.locator("[data-map-zoom='1']").click();
    await expect(page.locator("[data-map-status]")).toHaveText("Zoom 115%");
    await page.locator("[data-map-marker]").first().click();
    await expect(page.locator("[data-map-status]")).toHaveText("Selected RELAY A-7");

    await page.locator("[data-feed]").scrollIntoViewIfNeeded();
    await page.locator("[data-feed-toggle]").click();
    await page.waitForTimeout(500);
    await expect(page.locator("[data-feed-time]")).not.toHaveText("0%");

    expect(errors).toEqual([]);
  });
});
