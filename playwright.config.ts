import { defineConfig, devices } from '@playwright/test';

// Values set here win over .env.local, so a real key on this machine is never used by a test.
const server = (port: number, env: Record<string, string>) => ({
  command: `npx next start -p ${port}`,
  port,
  reuseExistingServer: false,
  env,
});

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  fullyParallel: true,
  workers: '50%',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:3200', trace: 'retain-on-failure' },
  // Run `npm run build` first: these checks are for the production output.
  webServer: [
    server(3200, { RESEND_API_KEY: '', CONTACT_FROM_EMAIL: '', CONTACT_TO_EMAIL: '' }),
    server(3201, {
      RESEND_API_KEY: 'test-key',
      CONTACT_FROM_EMAIL: 'from@example.com',
      CONTACT_TO_EMAIL: 'to@example.com',
      NODE_OPTIONS: '--import ./tests/e2e/support/stub-resend.mjs',
    }),
  ],
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
