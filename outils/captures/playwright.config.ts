import { defineConfig, devices } from '@playwright/test';

// Screenshots of the documentation (RG-AIDE-017): 1280 x 800, light theme, one worker, against BASE_URL. Run by capturer.sh.
export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  outputDir: '.resultats',
  timeout: 600_000,
  retries: 0,
  workers: 1,
  reporter: [['line']],
  use: {
    baseURL: process.env['BASE_URL'],
    trace: 'off',
    colorScheme: 'light',
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } }],
});
