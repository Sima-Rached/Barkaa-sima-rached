import { defineConfig } from '@playwright/test';

const executablePath =
  process.env['PLAYWRIGHT_EXECUTABLE_PATH'] ?? process.env['CHROME_BIN'];

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4201',
    browserName: 'chromium',
    launchOptions: executablePath ? { executablePath } : {},
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npx ng serve --host 127.0.0.1 --port 4201 --proxy-config proxy.conf.json',
    url: 'http://127.0.0.1:4201',
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000,
  },
});
