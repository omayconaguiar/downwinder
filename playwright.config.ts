import { defineConfig } from '@playwright/test';

/** Set E2E_URL to test a deployed host instead of local builds. */
const deployedUrl = process.env.E2E_URL;

export default defineConfig({
  testDir: './e2e',
  reporter: 'list',
  use: {
    baseURL: deployedUrl ?? 'http://localhost:3000',
    channel: 'chrome',
  },
  webServer: deployedUrl
    ? undefined
    : Object.entries({ spots: 3001, forecast: 3002, shell: 3000 }).map(([name, port]) => ({
        command: `pnpm --filter ${name} preview`,
        url: `http://localhost:${port}`,
        reuseExistingServer: !process.env.CI,
      })),
});
