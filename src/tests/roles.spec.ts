import { expect, test } from "@playwright/test";

import { API, apiToken, firstFreeLocation, login, uniqueId } from "./helpers";

test("technician can operate but has no dashboard or user admin", async ({ page }) => {
  await login(page, "technician");
  await expect(page.getByRole("button", { name: "Load pallet" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Dashboard" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Users" })).toHaveCount(0);
});

test("auditor sees the dashboard but cannot load or unload", async ({ page }) => {
  await login(page, "auditor");
  await expect(page.getByRole("link", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Load pallet" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Users" })).toHaveCount(0);
});

test("the backend refuses auditor stock operations and technician-only reads", async ({ request }) => {
  const auditor = await apiToken(request, "auditor");
  const technician = await apiToken(request, "technician");
  const location = await firstFreeLocation(request, technician);

  const load = await request.post(`${API}/api/operations/load/`, {
    headers: { Authorization: `Token ${auditor}` },
    data: { pallet_number: uniqueId("NO"), barcode: uniqueId("NOBC"), product_name: "x", quantity: 1, destination_location: location },
  });
  expect(load.status()).toBe(403);

  const unload = await request.post(`${API}/api/operations/unload/`, {
    headers: { Authorization: `Token ${auditor}` },
    data: { location },
  });
  expect(unload.status()).toBe(403);

  const dashboard = await request.get(`${API}/api/dashboard/occupancy/`, {
    headers: { Authorization: `Token ${technician}` },
  });
  expect(dashboard.status()).toBe(403);

  const users = await request.get(`${API}/api/users/`, {
    headers: { Authorization: `Token ${technician}` },
  });
  expect(users.status()).toBe(403);

  const anonymous = await request.get(`${API}/api/warehouse/map/`);
  expect(anonymous.status()).toBe(401);
});

test("non-admin is sent back to the map when opening the user admin page", async ({ page }) => {
  await login(page, "technician");
  await page.goto("/users");
  await expect(page.getByRole("grid", { name: "Warehouse floor map" })).toBeVisible();
});

test("admin creates a user and removes their access", async ({ page }) => {
  const username = uniqueId("e2e").toLowerCase();
  await login(page, "admin");
  await page.getByRole("link", { name: "Users" }).click();
  await expect(page.getByRole("heading", { name: "User administration" })).toBeVisible();

  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill("E2e-Password-12345");
  await page.getByLabel("Role").selectOption("AUDITOR");
  await page.getByRole("button", { name: "Create user" }).click();

  const row = page.locator(".user-row", { hasText: username });
  await expect(row).toBeVisible();
  await expect(row).toContainText("AUDITOR");

  await row.getByRole("button", { name: "Remove access" }).click();
  await expect(page.getByText(`User ${username} removed.`)).toBeVisible();
  await expect(page.locator(".user-row", { hasText: username })).toHaveCount(0);
});