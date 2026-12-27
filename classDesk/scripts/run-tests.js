const { spawnSync } = require('node:child_process');
const path = require('node:path');

const [environment, suite, ...playwrightArgs] = process.argv.slice(2);
const suites = {
  smoke: ['tests/modules', '--project=chromium'],
  functional: ['tests/functional', '--project=chromium'],
  regression: [
    'tests/auth/login.spec.ts',
    'tests/auth/register.spec.ts',
    '--project=chromium',
    '--grep-invert',
    'does not execute injected text as markup',
  ],
};

if (!environment || !['DEV', 'QA', 'UAT', 'PROD'].includes(environment.toUpperCase())) {
  throw new Error('Choose an environment: DEV, QA, UAT, or PROD.');
}

if (!suite || !Object.hasOwn(suites, suite.toLowerCase())) {
  throw new Error('Choose a test suite: smoke, functional, or regression.');
}

const playwrightCli = require.resolve('@playwright/test/cli');
const result = spawnSync(
  process.execPath,
  [playwrightCli, 'test', ...suites[suite.toLowerCase()], ...playwrightArgs],
  {
    env: { ...process.env, CLASSDESK_ENV: environment.toUpperCase() },
    stdio: 'inherit',
    cwd: path.resolve(__dirname, '..'),
  },
);

if (result.error) {
  throw result.error;
}

process.exit(result.status ?? 1);
