import { expect, test } from "@playwright/test";

import { apiLoad, apiToken, apiUnload, cell, firstFreeLocation, login, uniqueId } from "./helpers";

test("technician loads a pallet, then unloads it", async ({ page, request }) => {
  const token = await apiToken(request, "technician");
  const location = await firstFreeLocation(request, token);
  const id = uniqueId("LOAD");

  try {
    await login(page, "technician");
    await expect(cell(page, location, "free")).toBeVisible();

    await page.getByRole("button", { name: "Load pallet" }).click();
    const dialog = page.getByRole("dialog", { name: "Load pallet" });
    await dialog.getByLabel("Pallet number").fill(id);
    await dialog.getByLabel("Barcode").fill(`BC-${id}`);
    await dialog.getByLabel("Product name").fill("Playwright widgets");
    await dialog.getByLabel("Quantity").fill("12");
    await dialog.getByLabel("Destination storage location").selectOption(location);
    await dialog.getByRole("button", { name: "Load pallet" }).click();

    await expect(page.getByText("Pallet loaded.")).toBeVisible();
    await expect(cell(page, location, "occupied")).toBeVisible();

    await cell(page, location, "occupied").click();
    await expect(page.getByText(id, { exact: true })).toBeVisible();
    await expect(page.getByText("Playwright widgets")).toBeVisible();

    await page.getByRole("button", { name: "Unload pallet" }).click();
    await page.getByRole("dialog", { name: "Unload pallet" }).getByRole("button", { name: "Unload pallet" }).click();

    await expect(page.getByText(`Pallet unloaded from ${location}.`)).toBeVisible();
    await expect(cell(page, location, "free")).toBeVisible();
    await expect(page.getByRole("button", { name: "Unload pallet" })).toHaveCount(0);
  } finally {
    await apiUnload(request, token, location);
  }
});

test("loading with a duplicate barcode is rejected and changes nothing", async ({ page, request }) => {
  const token = await apiToken(request, "technician");
  const first = await firstFreeLocation(request, token);
  const id = uniqueId("DUP");
  await apiLoad(request, token, { pallet_number: id, barcode: `BC-${id}`, product_name: "Original", quantity: 1 }, first);

  try {
    await login(page, "technician");
    await page.getByRole("button", { name: "Load pallet" }).click();
    const dialog = page.getByRole("dialog", { name: "Load pallet" });
    await dialog.getByLabel("Pallet number").fill(uniqueId("OTHER"));
    await dialog.getByLabel("Barcode").fill(`BC-${id}`); // already in the warehouse
    await dialog.getByLabel("Product name").fill("Should not be saved");
    await dialog.getByLabel("Quantity").fill("3");
    await dialog.getByRole("button", { name: "Load pallet" }).click();

    await expect(dialog.getByText("This barcode is already in the warehouse.")).toBeVisible();
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByText("Pallet loaded.")).toHaveCount(0);
  } finally {
    await apiUnload(request, token, first);
  }
});

test("quantity below 1 is rejected with a readable message", async ({ page }) => {
  await login(page, "technician");
  await page.getByRole("button", { name: "Load pallet" }).click();
  const dialog = page.getByRole("dialog", { name: "Load pallet" });
  await dialog.getByLabel("Pallet number").fill(uniqueId("QTY"));
  await dialog.getByLabel("Barcode").fill(uniqueId("QTYBC"));
  await dialog.getByLabel("Product name").fill("Zero quantity");
  await dialog.getByLabel("Quantity").fill("0");
  await dialog.getByRole("button", { name: "Load pallet" }).click();
  await expect(dialog.getByText(/Quantity: Ensure this value is greater than or equal to 1/)).toBeVisible();
});

test("a change made in another session appears within five seconds", async ({ browser, request }) => {
  const token = await apiToken(request, "technician");
  const location = await firstFreeLocation(request, token);
  const id = uniqueId("SYNC");

  const watcherContext = await browser.newContext();
  const watcher = await watcherContext.newPage();
  try {
    await login(watcher, "auditor");
    await expect(cell(watcher, location, "free")).toBeVisible();

    await apiLoad(request, token, { pallet_number: id, barcode: `BC-${id}`, product_name: "Sync goods", quantity: 2 }, location);
    await expect(cell(watcher, location, "occupied")).toBeVisible({ timeout: 6_000 });

    await apiUnload(request, token, location);
    await expect(cell(watcher, location, "free")).toBeVisible({ timeout: 6_000 });
  } finally {
    await apiUnload(request, token, location);
    await watcherContext.close();
  }
});