import { test, expect } from "@playwright/test";

test.describe("board and files", () => {
  test("moves tasks across kanban columns", async ({ page }) => {
    await page.goto("/board.html", { waitUntil: "networkidle" });
    const backlog = page.locator('[data-board-column="backlog"]');
    const progress = page.locator('[data-board-column="progress"]');
    await expect(backlog).toContainText("Update firewall rules");

    await backlog.locator(".task-card", { hasText: "Update firewall rules" }).locator('[data-task-to="progress"]').click();
    await expect(progress).toContainText("Update firewall rules");
    await expect(backlog).not.toContainText("Update firewall rules");
  });

  test("creates a task", async ({ page }) => {
    await page.goto("/board.html", { waitUntil: "networkidle" });
    await page.locator("[data-task-open]").click();
    await page.fill("#taskName", "Check relay logs");
    await page.selectOption("#taskPriority", "high");
    await page.locator('[data-task-form] button[type="submit"]').click();
    await expect(page.locator(".toast", { hasText: "Task created" })).toBeVisible();
    await expect(page.locator('[data-board-column="backlog"]')).toContainText("Check relay logs");
  });

  test("uploads and deletes a file", async ({ page }) => {
    await page.goto("/files.html", { waitUntil: "networkidle" });
    await page.setInputFiles("[data-file-upload]", {
      name: "report.txt", mimeType: "text/plain", buffer: Buffer.from("demo")
    });
    await expect(page.locator("[data-file-grid]")).toContainText("report.txt");
    await page.locator(".file-card", { hasText: "report.txt" }).locator("[data-file-delete]").click();
    await expect(page.locator("[data-file-grid]")).not.toContainText("report.txt");
  });
});
