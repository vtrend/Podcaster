import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://localhost:4173';

export default defineConfig({
  testDir: './e2e',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  use: { baseURL, trace: 'on-first-retry' },
  // The app is reviewed in desktop Google Chrome, so the installed one is used.
  projects: [{ name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } }],
  webServer: {
    command: 'pnpm start',
    // The server also receives fake Apple responses.
    env: { NODE_OPTIONS: '--import ./e2e/support/mockServerFetch.ts' },
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
