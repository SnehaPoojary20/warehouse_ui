import { expect, test } from "@playwright/test";

test("technician can open load pallet dialog", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Load pallet" }).click();

  await expect(page.getByRole("dialog", { name: "Load pallet" })).toBeVisible();
  await expect(page.getByLabel("Pallet number")).toBeVisible();
});