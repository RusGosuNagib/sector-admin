import { test, expect } from "@playwright/test";


test.describe("operator form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/forms.html", { waitUntil: "networkidle" });
  });

  test("accepts a dropped file and shows its name and size", async ({ page }) => {
    const dataTransfer = await page.evaluateHandle(() => {
      const dt = new DataTransfer();
      dt.items.add(new File(["scan-bytes"], "id-scan.png", { type: "image/png" }));
      return dt;
    });

    const zone = page.locator("[data-dropzone]");
    await zone.dispatchEvent("drop", { dataTransfer });

    await expect(zone).toHaveClass(/has-file/);
    await expect(page.locator("[data-dropzone-file]")).toBeVisible();
    await expect(page.locator("[data-dropzone-name]")).toHaveText("id-scan.png");
    await expect(page.locator("[data-dropzone-size]")).toHaveText("10 B");

    await page.locator("[data-dropzone-remove]").click();
    await expect(page.locator("[data-dropzone-file]")).toBeHidden();
    await expect(zone).not.toHaveClass(/has-file/);
  });

  test("rejects unsupported MIME types and oversized files", async ({ page }) => {
    const zone = page.locator("[data-dropzone]");

    await page.setInputFiles("#fUpload", {
      name: "notes.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("nope")
    });
    await expect(zone).toHaveClass(/is-error/);
    await expect(page.locator("[data-dropzone-error]")).toContainText("Unsupported file type");

    await page.setInputFiles("#fUpload", {
      name: "huge.png",
      mimeType: "image/png",
      buffer: Buffer.alloc(8 * 1024 * 1024 + 1)
    });
    await expect(page.locator("[data-dropzone-error]")).toContainText("too large");
    await expect(page.locator("[data-dropzone-file]")).toBeHidden();
  });

  test("masks card, expiry and callsign input", async ({ page }) => {
    await page.fill("#fCard", "1234567890123456");
    await expect(page.locator("#fCard")).toHaveValue("1234 5678 9012 3456");

    await page.fill("#fExp", "1229");
    await expect(page.locator("#fExp")).toHaveValue("12 / 29");

    await page.fill("#fCvc", "1a2b3c");
    await expect(page.locator("#fCvc")).toHaveValue("12");

    await page.fill("#fCall", "ab_c1!");
    await expect(page.locator("#fCall")).toHaveValue("ABC1");
  });

  test("validates email on blur and links the error", async ({ page }) => {
    const email = page.locator("#fMail");
    await email.fill("");
    await page.locator("#fFirst").focus();

    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator(".field.is-invalid #fMail")).toHaveCount(1);
    const describedBy = await email.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    await expect(page.locator(`#${describedBy.split(" ").pop()}`)).toBeVisible();

    await email.fill("k.voss@sector-ui.example");
    await expect(email).not.toHaveAttribute("aria-invalid", "true");
  });

  test("blocks submit when the email is invalid", async ({ page }) => {
    await page.fill("#fMail", "not-an-email");
    await page.locator('button[type="submit"]').click();

    await expect(page.locator(".toast", { hasText: "Validation failed" })).toBeVisible();
    await expect(page.locator(".toast", { hasText: "Record stored" })).toHaveCount(0);
    await expect(page.locator("#fMail")).toHaveAttribute("aria-invalid", "true");
  });

  test("updates the bio character counter", async ({ page }) => {
    const counter = page.locator("[data-bio-count]");
    const bio = page.locator("#fBio");

    const initial = (await bio.inputValue()).length;
    await expect(counter).toHaveText(String(initial));

    await bio.fill("abcde");
    await expect(counter).toHaveText("5");
    await expect(page.locator("[data-bio-count]").locator("xpath=ancestor::span[contains(@class,'field__hint')]")).not.toHaveClass(/is-near/);

    await bio.fill("x".repeat(380));
    await expect(page.locator("[data-bio-count]").locator("xpath=ancestor::span[contains(@class,'field__hint')]")).toHaveClass(/is-near/);
  });

  test("asks for confirmation before discarding a dirty form", async ({ page }) => {
    await page.fill("#fFirst", "EDITED");
    await page.locator("[data-discard-form]").click();

    const modal = page.locator("#discardModal");
    await expect(modal).toHaveClass(/is-open/);

    await page.locator("[data-discard-confirm]").click();
    await expect(modal).not.toHaveClass(/is-open/);
    await expect(page.locator("#fFirst")).toHaveValue("KAI");
    await expect(page.locator("form[data-validate]")).toHaveAttribute("data-dirty", "false");
  });

  test("submits asynchronously and handles server errors with retry", async ({ page }) => {
    const form = page.locator("form[data-validate]");
    const submit = page.locator('button[type="submit"]');

    await submit.click();
    await expect(submit).toBeDisabled();
    await expect(submit).toHaveClass(/btn--loading/);
    await expect(page.locator(".toast", { hasText: "Record stored" })).toBeVisible({ timeout: 4000 });
    await expect(submit).toBeEnabled();

    await form.evaluate((el) => el.setAttribute("data-demo-fail", "true"));
    await submit.click();

    const failure = page.locator(".toast", { hasText: "Save failed" });
    await expect(failure).toBeVisible({ timeout: 4000 });
    await expect(failure.locator(".toast__action")).toContainText("Retry");

    await failure.locator(".toast__action").click();
    await expect(page.locator(".toast", { hasText: "Record stored" })).toBeVisible({ timeout: 4000 });
  });
});
