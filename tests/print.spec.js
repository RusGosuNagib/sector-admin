import { test, expect } from "@playwright/test";

test.describe("print styles", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ media: "print" });
  });

  test("hides navigation and switches tables to a white printable layout", async ({ page }) => {
    await page.goto("/tables.html", { waitUntil: "networkidle" });

    await expect(page.locator(".sidebar")).toBeHidden();
    await expect(page.locator(".topbar")).toBeHidden();
    await expect(page.locator(".foot")).toBeHidden();
    await expect(page.locator(".page-actions")).toBeHidden();

    const styles = await page.evaluate(() => ({
      mainMargin: getComputedStyle(document.querySelector(".main")).marginLeft,
      contentPadding: getComputedStyle(document.querySelector(".content")).paddingTop,
      body: getComputedStyle(document.body).backgroundColor,
      header: getComputedStyle(document.querySelector(".table thead")).display,
      border: getComputedStyle(document.querySelector(".panel")).borderTopColor
    }));

    expect(styles.mainMargin).toBe("0px");
    expect(styles.contentPadding).toBe("0px");
    expect(styles.body).toBe("rgb(255, 255, 255)");
    expect(styles.header).toBe("table-header-group");
    expect(styles.border).toBe("rgb(187, 187, 187)");
  });

  test("prints profile and table pages as PDF", async ({ page }) => {
    for (const path of ["profile.html", "tables.html", "activity.html"]) {
      await page.goto(`/${path}`, { waitUntil: "networkidle" });
      const pdf = await page.pdf({ format: "A4", printBackground: true });
      expect(pdf.length).toBeGreaterThan(1000);
    }
  });

  test("removes decorative layers and chart toolbars", async ({ page }) => {
    await page.goto("/charts.html", { waitUntil: "networkidle" });

    await expect(page.locator(".chart-tools").first()).toBeHidden();
    const decorations = await page.evaluate(() => ({
      scanlines: getComputedStyle(document.body, "::after").display,
      bodyBefore: getComputedStyle(document.body, "::before").display
    }));

    expect(decorations.scanlines).toBe("none");
    expect(decorations.bodyBefore).toBe("none");
  });
});
