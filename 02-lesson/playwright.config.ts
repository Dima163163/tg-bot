import { defineConfig, devices } from '@playwright/test';
import { resolve } from 'node:path';

process.env.PLAYWRIGHT_BROWSERS_PATH ??= resolve('node_modules/.cache/lesson-playwright');

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://127.0.0.1:4174', trace: 'retain-on-failure', ...devices['Desktop Chrome'] },
  webServer: {
    command: 'node scripts/e2e-web-server.mjs',
    url: 'http://127.0.0.1:4174/login',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
