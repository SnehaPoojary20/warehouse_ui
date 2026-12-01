import { expect, test } from "@playwright/test";

import { apiLoad, apiToken, apiUnload, cell, firstFreeLocation, login, uniqueId } from "./helpers";

test("map shows 25 locations, a legend, and A1 as the transfer point", async ({ page }) => {
  await login(page, "auditor");
  await expect(page.getByRole("button", { name: /^[A-E][1-5]: / })).toHaveCount(25);
  await expect(cell(page, "A1", "transfer point")).toBeVisible();
  // state is written as text, not only colour
  await expect(page.locator(".location-state", { hasText: "Transfer" })).toHaveCount(1);
});

test("selecting an occupied location shows its pallet details", async ({ page, request }) => {
  const token = await apiToken(request, "technician");
  const location = await firstFreeLocation(request, token);
  const id = uniqueId("MAP");
  await apiLoad(request, token, { pallet_number: id, barcode: `BC-${id}`, product_name: "Map test goods", quantity: 7 }, location);

  try {
    await login(page, "auditor");
    await cell(page, location, "occupied").click();
    await expect(page.getByRole("heading", { name: `Location ${location}` })).toBeVisible();
    await expect(page.getByText(id, { exact: true })).toBeVisible();
    await expect(page.getByText("Map test goods")).toBeVisible();
  } finally {
    await apiUnload(request, token, location);
  }
});

test("layout fits a phone screen without horizontal scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await login(page, "technician");
  await expect(cell(page, "A1", "transfer point")).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});