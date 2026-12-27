import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { expect, test } from '../../fixtures/fixture';
import { authCredentials, authStatePath } from '../../config/auth-credentials';

test('authenticate once and save browser storage state', async ({ page, loginPage }) => {
  const { email, password } = authCredentials;
  if (!email || !password) {
    throw new Error('CLASSDESK_EMAIL and CLASSDESK_PASSWORD are required for authenticated tests.');
  }

  await loginPage.open();
  await loginPage.logIn(email, password);
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 15_000 });

  await mkdir(path.dirname(authStatePath), { recursive: true });
  await page.context().storageState({ path: authStatePath });
});
