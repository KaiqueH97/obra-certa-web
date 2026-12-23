import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 2,
  timeout: 45_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:3177',
    browserName: 'chromium',
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 320, height: 740 }, isMobile: true, hasTouch: true } },
  ],
  webServer: [{
    command: 'node tests/browser/fixtures/auth-server.mjs',
    url: 'http://127.0.0.1:3178/health',
    reuseExistingServer: false,
  }, {
    command: 'npm run build && npm run start -- --hostname 127.0.0.1 --port 3177',
    url: 'http://127.0.0.1:3177/login',
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      NEXT_TELEMETRY_DISABLED: '1',
      PLAYWRIGHT_TEST: '1',
      NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:3178',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'browser-test-placeholder-not-a-real-key',
    },
  }],
});
