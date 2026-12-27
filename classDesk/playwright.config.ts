import { defineConfig, devices } from '@playwright/test';
import {
  authStatePath,
  hasAuthCredentials,
  hasAuthState,
  hasSavedAuthState,
} from './config/auth-credentials';
import { baseURL } from './config/environment';

const needsAuthSetup =
  hasAuthCredentials && (!hasSavedAuthState || process.env.CLASSDESK_REFRESH_AUTH_STATE === 'true');
const emptyStorageState = { cookies: [], origins: [] };

export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  outputDir: 'reports/test-results',
  workers: 1,
  
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  
  /* Retry on CI only */
 
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [['html', { outputFolder: 'reports/html', open: 'never' }]],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    headless: false,
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL,
    storageState: hasAuthState ? authStatePath : emptyStorageState,

    trace: 'retain-on-failure',
  },

  /* Configure projects for major browsers */
  projects: [
    ...(needsAuthSetup
      ? [
          {
            name: 'setup',
            testMatch: /auth[\\/]setup\.ts/,
            use: { storageState: emptyStorageState },
          },
        ]
      : []),
    {
      name: 'chromium',
      testIgnore: /auth[\\/]setup\.ts/,
      dependencies: needsAuthSetup ? ['setup'] : [],
      use: { ...devices['Desktop Chrome'] },
    }
  
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
