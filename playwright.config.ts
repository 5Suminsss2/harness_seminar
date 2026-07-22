import { defineConfig } from '@playwright/test';

// All three projects use Chromium (viewport-only emulation) rather than
// Playwright's WebKit-backed device presets, so this suite only needs the
// Chromium browser binary installed. The requirement being verified is
// "동일한 티켓 비율" across breakpoints, not engine-specific rendering.
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 90_000,
  fullyParallel: false,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  webServer: {
    command: 'npm run dev -- --port 5183 --strictPort',
    port: 5183,
    reuseExistingServer: true,
    timeout: 60_000,
  },
  use: {
    baseURL: 'http://localhost:5183',
    browserName: 'chromium',
    screenshot: 'off',
  },
  projects: [
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
    {
      name: 'tablet',
      use: { viewport: { width: 834, height: 1112 }, isMobile: true, hasTouch: true },
    },
    {
      name: 'desktop',
      use: { viewport: { width: 1440, height: 900 } },
    },
  ],
});
