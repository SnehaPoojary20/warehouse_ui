import { expect, test } from "@playwright/test";

test("warehouse map displays 25 locations", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("grid", { name: "Warehouse floor map" })).toBeVisible();
  await expect(page.getByText("A1")).toBeVisible();
  await expect(page.getByText("E5")).toBeVisible();
});