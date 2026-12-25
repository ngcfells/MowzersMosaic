import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  // Every test opens its own page with its own storage, so tests spread across workers.
  fullyParallel: true,
  workers: 3, // 8 to 12 min for the full run; 1 worker takes about 30. Raise only when the heat guard is ok.
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    // Returning players skip the first-visit welcome; welcome.spec.ts opts out.
    storageState: 'tests/storage-state.json',
    trace: 'off',
    video: 'off',
    screenshot: 'off',
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 960 },
        deviceScaleFactor: 1,
      },
    },
    {
      // Phone size: screen fit, layout, dialogs and touch. Game logic and music are the same at
      // every size, so features and music run on desktop only, apart from tests tagged @phone.
      name: 'phone',
      testIgnore: ['**/features.spec.ts', '**/music.spec.ts', '**/music-format.spec.ts'],
      use: {
        ...devices['Pixel 5'],
        viewport: { width: 375, height: 812 },
        deviceScaleFactor: 1,
      },
    },
    {
      name: 'phone-features',
      testMatch: '**/features.spec.ts',
      grep: /@phone/,
      use: {
        ...devices['Pixel 5'],
        viewport: { width: 375, height: 812 },
        deviceScaleFactor: 1,
      },
    },
    {
      // The engine of every iPhone browser, for the tests tagged @iphone: it lays some things out differently.
      name: 'iphone',
      testMatch: '**/features.spec.ts',
      grep: /@iphone/,
      use: {
        ...devices['iPhone 15'],
        viewport: { width: 393, height: 852 },
        deviceScaleFactor: 1,
      },
    },
  ],
  webServer: {
    command: 'bun run build && bun run preview',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
