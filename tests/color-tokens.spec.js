import { test, expect } from "@playwright/test";

test("color token swatches render their declared colors", async ({ page }) => {
  await page.goto("/components.html", { waitUntil: "networkidle" });
  const colors = await page.locator(".color-tile i").evaluateAll((tiles) =>
    tiles.map((tile) => getComputedStyle(tile).backgroundColor)
  );

  expect(colors).toEqual([
    "rgb(255, 196, 0)",
    "rgb(242, 239, 227)",
    "rgb(15, 16, 19)",
    "rgb(52, 53, 59)",
    "rgb(198, 245, 90)",
    "rgb(89, 214, 255)",
    "rgb(255, 159, 10)",
    "rgb(255, 68, 56)"
  ]);
});
