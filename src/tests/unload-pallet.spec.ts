import { expect, test } from "@playwright/test";

test("unload action requires an occupied location", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("button", { name: "Unload pallet" })).toHaveCount(0);
});