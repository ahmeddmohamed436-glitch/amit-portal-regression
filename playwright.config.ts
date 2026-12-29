import { defineConfig, devices } from '@playwright/test';
import { resolveBaseURL } from './config/environments';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  // One baseline per project and operating system, for example snapshots/chromium/win32/home-full-page.png
  snapshotPathTemplate: '{testDir}/../snapshots/{projectName}/{platform}/{arg}{ext}',
  expect: {
    toHaveScreenshot: {
      // Allows small anti-aliasing noise only. The tolerance is set only here.
      maxDiffPixelRatio: 0.01,
      // Stricter than the default 0.2, which did not notice a white panel turning pale pink (fault V1).
      threshold: 0.1,
      animations: 'disabled',
    },
  },
  use: {
    baseURL: resolveBaseURL(),
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 13'] } },
  ],
});
