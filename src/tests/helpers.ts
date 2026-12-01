import { expect, type APIRequestContext, type Page } from "@playwright/test";

export type Role = "admin" | "auditor" | "technician";

// Backend URL for data setup/cleanup. Same variable the evaluator supplies.
export const API =
  process.env.API_BASE_URL ??
  process.env.VITE_API_BASE_URL ??
  "http://127.0.0.1:8000";

export function credentials(role: Role) {
  const key = role.toUpperCase();
  const username = process.env[`EVAL_${key}_USERNAME`];
  const password = process.env[`EVAL_${key}_PASSWORD`];
  if (!username || !password) {
    throw new Error(`Set EVAL_${key}_USERNAME and EVAL_${key}_PASSWORD before running tests.`);
  }
  return { username, password };
}

export async function login(page: Page, role: Role) {
  const { username, password } = credentials(role);
  await page.goto("/login");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("grid", { name: "Warehouse floor map" })).toBeVisible();
}

export async function apiToken(request: APIRequestContext, role: Role) {
  const response = await request.post(`${API}/api/auth/login/`, { data: credentials(role) });
  expect(response.ok()).toBeTruthy();
  return (await response.json()).token as string;
}

type MapLocation = {
  code: string;
  is_transfer_point: boolean;
  is_occupied: boolean;
  pallet: { pallet_number: string } | null;
};

export async function apiMap(request: APIRequestContext, token: string) {
  const response = await request.get(`${API}/api/warehouse/map/`, {
    headers: { Authorization: `Token ${token}` },
  });
  expect(response.ok()).toBeTruthy();
  return (await response.json()) as {
    locations: MapLocation[];
    occupied_count: number;
    free_count: number;
  };
}

export async function firstFreeLocation(request: APIRequestContext, token: string) {
  const { locations } = await apiMap(request, token);
  const free = locations.find((l) => !l.is_transfer_point && !l.is_occupied);
  expect(free, "the warehouse has no free location").toBeTruthy();
  return free!.code;
}

export function uniqueId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export async function apiLoad(
  request: APIRequestContext,
  token: string,
  pallet: { pallet_number: string; barcode: string; product_name: string; quantity: number },
  destination: string,
) {
  const response = await request.post(`${API}/api/operations/load/`, {
    headers: { Authorization: `Token ${token}` },
    data: { ...pallet, destination_location: destination },
  });
  expect(response.status()).toBe(201);
}

// Cleanup helper: safe to call even if the location is already empty.
export async function apiUnload(request: APIRequestContext, token: string, location: string) {
  await request.post(`${API}/api/operations/unload/`, {
    headers: { Authorization: `Token ${token}` },
    data: { location },
  });
}

export function cell(page: Page, code: string, state: "free" | "occupied" | "transfer point") {
  return page.getByRole("button", { name: `${code}: ${state}` });
}