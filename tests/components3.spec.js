import { test, expect } from "@playwright/test";

async function open(page) {
  await page.addInitScript(() => {
    localStorage.setItem("sector.prefs", JSON.stringify({ theme: "dark" }));
  });
  await page.goto("/components-3.html", { waitUntil: "networkidle" });
}

test.describe("components 3 course layer", () => {
  test("updates live and demo reading progress", async ({ page }) => {
    await open(page);

    const live = page.locator("[data-readbar]");
    await expect(live).toHaveAttribute("aria-valuenow", "0");

    await page.locator("[data-readbar-demo-value='70']").click();
    await expect(page.locator("[data-readbar-demo]")).toHaveAttribute("aria-valuenow", "70");
    await expect(page.locator("[data-readbar-demo-label]")).toHaveText("70% прочитано");

    await page.locator("[data-readbar-demo-value='100']").click();
    await expect(page.locator("[data-readbar-demo]")).toHaveClass(/is-complete/);

    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect(live).toHaveAttribute("aria-valuenow", "100");
    await expect(live).toHaveClass(/is-complete/);

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(live).toHaveAttribute("aria-valuenow", "0");
  });

  test("highlights the article TOC and collapses it on mobile", async ({ page }) => {
    await open(page);

    await page.evaluate(() => document.getElementById("demo-typography").scrollIntoView({ behavior: "instant" }));
    await expect(page.locator("[data-toc] a.is-active")).toHaveAttribute("href", "#demo-typography");

    await expect(page.locator("[data-toc]")).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator("[data-toc]")).toBeHidden();
    await expect(page.locator("[data-toc-mobile]")).toBeVisible();
    await page.locator("[data-toc-mobile] summary").click();
    await expect(page.locator("[data-toc-mobile]")).toHaveAttribute("open", "");
  });

  test("copies code and scrolls long examples internally", async ({ page }) => {
    await open(page);

    await expect(page.locator(".code-line")).toHaveCount(10);
    const button = page.locator("[data-code-copy]").first();
    await button.click();
    await expect(button).toHaveText("Скопировано");
    await expect(button).toHaveAttribute("aria-label", "Скопировано");
    await expect(page.locator("[data-code-status]").first()).toHaveText("Код скопирован в буфер обмена.");

    const json = page.locator("[data-code-block]").nth(1).locator(".code-block__pre");
    await expect(json).toHaveAttribute("tabindex", "0");
    const scrolls = await json.evaluate((el) => el.scrollHeight > el.clientHeight);
    expect(scrolls).toBe(true);
  });

  test("validates single and multiple choice quizzes", async ({ page }) => {
    await open(page);

    const single = page.locator("[data-quiz-id='causal-mask']");
    await expect(single.locator("[data-quiz-result]")).toHaveCSS("display", "none");
    await single.locator("input[value='1']").check();
    await expect(single.locator("[data-quiz-result]")).toContainText("Неверно");
    await expect(single.locator(".quiz__option.is-wrong")).toHaveCount(1);
    await expect(single.locator(".quiz__option.is-revealed")).toHaveCount(1);
    await expect(single.locator("[data-quiz-explanation]")).toBeVisible();

    await single.locator("input[value='0']").check();
    await expect(single.locator("[data-quiz-result]")).toHaveText("Верно.");
    await expect(single.locator(".quiz__option.is-correct")).toHaveCount(1);

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("[data-quiz-id='causal-mask'] [data-quiz-result]")).toHaveText("Верно.");

    const multi = page.locator("[data-quiz-id='token-facts']");
    await multi.locator("input[value='0']").check();
    await multi.locator("input[value='2']").check();
    await multi.locator("[data-quiz-check]").click();
    await expect(multi.locator("[data-quiz-result]")).toHaveText("Верно.");

    await multi.locator("input[value='2']").uncheck();
    await multi.locator("input[value='1']").check();
    await multi.locator("[data-quiz-check]").click();
    await expect(multi.locator("[data-quiz-result]")).toContainText("Неверно");
  });

  test("tracks course progress and survives a reload", async ({ page }) => {
    await open(page);

    const progress = page.locator("[data-course-progress]");
    await page.locator("[data-course-complete]").click();
    await expect(progress.locator("[data-progress-label]")).toHaveText("20%");
    await expect(progress.locator("[data-progress-count]")).toHaveText("1 / 5");
    await expect(progress.locator("[data-progress-bar]")).toHaveAttribute("aria-valuenow", "20");
    await expect(page.locator(".module-card [data-module-count]")).toHaveText("1 / 5 шагов");
    await expect(page.locator(".module-card [data-lesson-id='1.1'] [data-lesson-state]")).toHaveText("Пройден");

    await page.reload({ waitUntil: "networkidle" });
    await expect(progress.locator("[data-progress-label]")).toHaveText("20%");

    await page.locator(".module-card [data-lesson-id='1.2']").click();
    await expect(progress).toHaveAttribute("data-current-lesson", "1.2");
    await page.locator("[data-course-complete]").click();
    await expect(progress.locator("[data-progress-label]")).toHaveText("40%");

    page.once("dialog", (dialog) => dialog.accept());
    await page.locator("[data-progress-reset]").click();
    await expect(progress.locator("[data-progress-label]")).toHaveText("0%");
    await expect(progress.locator("[data-progress-count]")).toHaveText("0 / 5");
  });

  test("shows lesson states and collapses the lesson nav on mobile", async ({ page }) => {
    await open(page);

    const module = page.locator(".module-card");
    await expect(module.locator("[data-lesson-id]")).toHaveCount(5);
    await expect(module.locator(".lesson-link--locked")).toHaveCount(1);
    await expect(module.locator("[data-lesson-id='1.1']")).toHaveAttribute("title");

    const details = page.locator("[data-lesson-nav]");
    await expect(details).toHaveAttribute("open", "");

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(details).not.toHaveAttribute("open", "");
    await page.locator("[data-lesson-nav] summary").click();
    await expect(details).toHaveAttribute("open", "");
  });
});
