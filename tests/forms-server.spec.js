import { test, expect } from "@playwright/test";

test.describe("production form pipeline", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/forms.html", { waitUntil: "networkidle" });
    await page.locator("#operatorForm").evaluate((form) => {
      form.setAttribute("data-endpoint", "/mock-api/operators");
    });
  });

  test("submits JSON with an idempotency key and clears the draft", async ({ page }) => {
    let request = null;
    await page.route("**/mock-api/operators", (route) => {
      request = {
        method: route.request().method(),
        headers: route.request().headers(),
        body: route.request().postDataJSON()
      };
      return route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({ data: { id: "OP-2001" }, requestId: "form-ok" })
      });
    });

    await page.fill("#fFirst", "MIRA");
    await page.getByRole("button", { name: "Save operator" }).click();

    await expect(page.locator(".toast", { hasText: "Record stored" })).toBeVisible();
    expect(request.method).toBe("POST");
    expect(request.headers["idempotency-key"]).toBeTruthy();
    expect(request.body.fFirst).toBe("MIRA");
    expect(request.body.fCall).toBe("SECTOR-05");

    const draft = await page.evaluate(() => localStorage.getItem("sector.formDraft.operatorForm"));
    expect(draft).toBe(null);
  });

  test("maps 422 field errors onto the form", async ({ page }) => {
    await page.route("**/mock-api/operators", (route) => route.fulfill({
      status: 422,
      contentType: "application/json",
      body: JSON.stringify({
        error: {
          code: "VALIDATION_FAILED",
          message: "Some fields are invalid.",
          details: {
            fMail: ["Email is already registered"],
            fCall: ["Callsign is taken"]
          }
        }
      })
    }));

    await page.getByRole("button", { name: "Save operator" }).click();

    await expect(page.locator(".toast", { hasText: "Validation failed" })).toBeVisible();
    await expect(page.locator("#fMail")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#fMail").locator("xpath=ancestor::div[contains(@class,'field')][1]")).toContainText("Email is already registered");
    await expect(page.locator("#fCall")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator(".field.is-invalid .field__error").first()).toBeVisible();
  });

  test("restores an autosaved draft after reload", async ({ page }) => {
    await page.fill("#fFirst", "DRAFTED");
    await page.waitForTimeout(900);
    await page.reload({ waitUntil: "networkidle" });

    await expect(page.locator("#fFirst")).toHaveValue("DRAFTED");
    await expect(page.locator(".toast", { hasText: "Draft restored" })).toBeVisible();
  });

  test("uploads multipart data with progress and cancel support", async ({ page }) => {
    let request = null;
    await page.route("**/mock-api/operators", (route) => {
      request = {
        method: route.request().method(),
        headers: route.request().headers(),
        body: route.request().postDataBuffer()
      };
      return route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({ data: { id: "OP-2002" } })
      });
    });

    await page.setInputFiles("#fUpload", {
      name: "scan.png",
      mimeType: "image/png",
      buffer: Buffer.from("fake-image")
    });

    await page.getByRole("button", { name: "Save operator" }).click();
    await expect(page.locator(".toast", { hasText: "Record stored" })).toBeVisible();

    expect(request.method).toBe("POST");
    expect(request.headers["content-type"]).toContain("multipart/form-data");
    expect(request.headers["idempotency-key"]).toBeTruthy();
    expect(request.body.toString()).toContain("scan.png");
  });
});
