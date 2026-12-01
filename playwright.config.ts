import { defineConfig, devices } from '@playwright/test';

// The tests run against a built website served the way a static host serves
// it (scripts/serve.mjs: real 404s). Build first: `npm run build:demo`.
// CLEARDAY_URL points them at another server (e.g. a live rehearsal build).
const port = 4323;
/** The Turnstile test build (tests/turnstile.spec.ts names the same port). */
const turnstilePort = 4423;
const external = process.env.CLEARDAY_URL;

export default defineConfig({
  testDir: 'tests',
  timeout: 45_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: { baseURL: external ?? `http://127.0.0.1:${port}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 900 } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 900 } } },
  ],
  webServer: external
    ? undefined
    : [
        { command: `node scripts/serve.mjs dist --port ${port}`, url: `http://127.0.0.1:${port}/`, reuseExistingServer: !process.env.CI },
        // tests/turnstile.spec.ts: the demo built with Cloudflare's test site key (dist-turnstile/, a few seconds).
        {
          command: `node scripts/build-turnstile-demo.mjs && node scripts/serve.mjs dist-turnstile --port ${turnstilePort}`,
          url: `http://127.0.0.1:${turnstilePort}/`,
          reuseExistingServer: !process.env.CI,
          timeout: 180_000,
        },
      ],
});
