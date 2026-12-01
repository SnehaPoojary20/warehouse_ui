import { expect, test } from "@playwright/test";

import { apiMap, apiToken, login, type Role } from "./helpers";

test("auditor dashboard shows live counts and seven days of history", async ({ page, request }) => {
  const token = await apiToken(request, "auditor");
  const map = await apiMap(request, token);

  await login(page, "auditor");
  await page.getByRole("link", { name: "Dashboard" }).click();
  await expect(page.getByRole("heading", { name: "Auditor dashboard" })).toBeVisible();

  await expect(page.locator(".stat-card", { hasText: "Occupied" })).toContainText(String(map.occupied_count));
  await expect(page.locator(".stat-card", { hasText: "Free" })).toContainText(String(map.free_count));
  await expect(page.locator(".stat-card", { hasText: "Total capacity" })).toContainText("24");
  await expect(page.locator(".history-list li")).toHaveCount(7);
});

for (const role of ["admin", "auditor", "technician"] as Role[]) {
  test(`${role} can view the shuttle status`, async ({ page }) => {
    await login(page, role);
    await page.getByRole("link", { name: "Shuttle" }).click();
    await expect(page.getByRole("heading", { name: "SHUTTLE-01" })).toBeVisible();
    await expect(page.getByText("Battery")).toBeVisible();
    await expect(page.getByRole("progressbar")).toBeVisible();
  });
}