import { expect, test } from '../../fixtures/fixture';
import { authCredentials } from '../../config/auth-credentials';
import authData from '../../test-data/auth/auth.json';

test.describe('Login page', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ page, loginPage }) => {
    await loginPage.open();
    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.heading).toBeVisible();
  });

  test('shows all login controls and a masked password field', async ({ loginPage }) => {
    await expect(loginPage.emailInput).toHaveAttribute('type', 'email');
    await expect(loginPage.emailInput).toHaveAttribute('autocomplete', 'username');
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    await expect(loginPage.passwordInput).toHaveAttribute('autocomplete', 'current-password');
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.forgotPasswordLink).toBeVisible();
    await expect(loginPage.registerLink).toBeVisible();
  });

  test('rejects invalid credentials', async ({ page, loginPage }) => {
    await loginPage.logIn(authData.invalidCredentials.unknownEmail, authData.invalidCredentials.wrongPassword);

    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.invalidCredentialsMessage).toBeVisible();
  });

  test('rejects a known email with an incorrect password', async ({ loginPage }) => {
    test.skip(!authCredentials.email, 'Set CLASSDESK_EMAIL');

    await loginPage.logIn(authCredentials.email!, 'DefinitelyWrong123');

    await expect(loginPage.invalidCredentialsMessage).toBeVisible();
  });

  test('enforces required email and password fields', async ({ loginPage }) => {
    await loginPage.submit();

    expect(await loginPage.emailInput.evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);
    expect(await loginPage.passwordInput.evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);
  });

  test('rejects malformed email format', async ({ loginPage }) => {
    await loginPage.emailInput.fill('not-an-email');
    await loginPage.passwordInput.fill('SomePassword123');
    await loginPage.submit();

    expect(await loginPage.emailInput.evaluate((input: HTMLInputElement) => input.validity.typeMismatch)).toBe(true);
  });

  test('submits with Enter', async ({ loginPage }) => {
    await loginPage.submitWithEnter(authData.invalidCredentials.unknownEmail, authData.invalidCredentials.wrongPassword);

    await expect(loginPage.invalidCredentialsMessage).toBeVisible();
  });

  test('does not execute injected text as markup', async ({ loginPage }) => {
    await loginPage.emailInput.fill('<img src=x onerror=alert(1)>');
    await loginPage.passwordInput.fill("' OR 1=1 --");

    await expect(loginPage.injectedImage).toHaveCount(0);
  });

  test('opens forgot-password page and can return to login', async ({ page, loginPage, forgotPasswordPage }) => {
    await loginPage.openForgotPassword();
    await expect(page).toHaveURL(/\/forgot-password$/);

    await expect(forgotPasswordPage.heading).toBeVisible();
    await expect(forgotPasswordPage.emailInput).toHaveAttribute('type', 'email');
    await expect(forgotPasswordPage.sendResetLinkButton).toBeVisible();
    await forgotPasswordPage.backToLoginLink.click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('navigates to registration', async ({ page, loginPage }) => {
    await loginPage.openRegistration();

    await expect(page).toHaveURL(/\/register$/);
  });
});
