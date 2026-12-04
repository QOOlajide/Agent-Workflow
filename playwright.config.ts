import { defineConfig, devices } from "@playwright/test";

// Port for the production server that the tests run against.
const PORT = 3100;

// Sentry is turned off for test runs so they don't send events.
// NEXT_PUBLIC_* values are inlined at `next build`, so this flag has to be
// present when the build runs, which is why it is set on the webServer.
// Spread only defined values so the type stays Record<string, string>.
const testEnv: Record<string, string> = {
  ...(Object.fromEntries(
    Object.entries(process.env).filter(([, v]) => v !== undefined)
  ) as Record<string, string>),
  NEXT_PUBLIC_SENTRY_DISABLED: "1",
};

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",

  // Stop the whole run after 30 minutes so the report is still produced.
  globalTimeout: 30 * 60 * 1000,

  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },

  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],

  // Build and serve the production app. Playwright starts this before the
  // tests and waits until the URL responds.
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 300 * 1000,
    env: testEnv,
  },
});
