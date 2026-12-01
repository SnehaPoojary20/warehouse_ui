import { defineConfig, devices } from "@playwright/test";

// The evaluator starts the UI and API first, so there is no `webServer` block.
export default defineConfig({
  testDir: "./src/tests",
  // Tests share one warehouse, so they run one at a time.
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30_000,
  expect: { timeout: 8_000 },
  reporter: [
    ["list"],
    [
      "json",
      {
        outputFile:
          process.env.PLAYWRIGHT_JSON_OUTPUT_FILE ?? "playwright-report/results.json",
      },
    ],
  ],
  use: {
    baseURL:
      process.env.UI_BASE_URL ?? process.env.BASE_URL ?? "http://127.0.0.1:5173",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});