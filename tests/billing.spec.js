import { test, expect } from "@playwright/test";

test.describe("billing", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/invoices.html", { waitUntil: "networkidle" });
  });

  test("lists invoices, totals and filters by status", async ({ page }) => {
    await expect(page.locator("[data-invoices-body] tr")).toHaveCount(4);
    await expect(page.locator("[data-billing-paid]")).toContainText("11,250");
    await expect(page.locator("[data-billing-overdue]")).toContainText("6,200");

    await page.selectOption("[data-invoice-status-filter]", "paid");
    await expect(page.locator("[data-invoices-body] tr")).toHaveCount(1);
    await expect(page.locator("[data-invoices-body]")).toContainText("ORBITAL RELAY");

    await page.selectOption("[data-invoice-status-filter]", "all");
    await page.fill("[data-invoice-search]", "DOCKSIDE");
    await expect(page.locator("[data-invoices-body] tr")).toHaveCount(1);
  });

  test("updates invoice status on the detail page", async ({ page }) => {
    await page.goto("/invoice.html?id=INV-2402", { waitUntil: "networkidle" });
    await expect(page.locator("[data-invoice-title]")).toHaveText("INV-2402");
    await expect(page.locator("[data-invoice-total]").first()).toHaveText("$7,600");
    await expect(page.locator("[data-invoice-status-chip]")).toHaveText("PENDING");

    await page.selectOption("[data-invoice-status]", "paid");
    await page.locator("[data-invoice-save-status]").click();

    await expect(page.locator("[data-invoice-status-chip]")).toHaveText("PAID");
    await expect(page.locator(".toast", { hasText: "Invoice updated" })).toBeVisible();

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("[data-invoice-status-chip]")).toHaveText("PAID");
  });

  test("creates a draft invoice and opens it", async ({ page }) => {
    page.on("dialog", (dialog) => dialog.accept("ACME OPS"));
    await page.locator("[data-invoice-new]").click();

    await expect(page).toHaveURL(/invoice\.html\?id=INV-/);
    await expect(page.locator("[data-invoice-client]")).toHaveText("ACME OPS");
    await expect(page.locator("[data-invoice-status-chip]")).toHaveText("DRAFT");
  });

  test("prints the invoice document", async ({ page }) => {
    await page.goto("/invoice.html?id=INV-2401", { waitUntil: "networkidle" });
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".sidebar")).toBeHidden();
    await expect(page.locator(".topbar")).toBeHidden();
    expect(await page.locator(".invoice-document").isVisible()).toBe(true);
  });
});
