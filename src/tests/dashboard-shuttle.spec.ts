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

  // the chart: one stacked bar per day, with a text description for screen readers
  const chart = page.getByRole("img", { name: /Occupancy over the last 7 days/ });
  await expect(chart).toBeVisible();
  await expect(chart.locator(".chart-day")).toHaveCount(7);

  // pallet inspection table lists every pallet in storage
  await expect(page.locator(".pallet-table tbody tr")).toHaveCount(map.occupied_count);
});

test("dashboard fits a phone screen without horizontal page scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await login(page, "auditor");
  await page.getByRole("link", { name: "Dashboard" }).click();
  await expect(page.getByRole("img", { name: /Occupancy over the last/ })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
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