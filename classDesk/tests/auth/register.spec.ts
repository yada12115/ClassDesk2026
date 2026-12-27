import { expect, test } from '../../fixtures/fixture';

test.describe('Registration page', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ page, registerPage }) => {
    await registerPage.openDetails();
    await expect(page).toHaveURL(/\/register$/);
    await expect(registerPage.heading).toBeVisible();
  });

  test('shows required registration fields, consent, and navigation', async ({ registerPage }) => {
    await expect(registerPage.instituteInput).toBeVisible();
    await expect(registerPage.ownerNameInput).toBeVisible();
    await expect(registerPage.emailInput).toHaveAttribute('type', 'email');
    await expect(registerPage.mobileInput).toHaveAttribute('type', 'tel');
    await expect(registerPage.passwordInput).toHaveAttribute('type', 'password');
    await expect(registerPage.confirmPasswordInput).toHaveAttribute('type', 'password');
    await expect(registerPage.agreementCheckbox).toBeVisible();
    await expect(registerPage.changePlanButton).toBeVisible();
    await expect(registerPage.createAccountButton).toBeVisible();
    await expect(registerPage.loginLink).toBeVisible();
  });

  test('continues from plan selection to account details', async ({ registerPage }) => {
    await registerPage.open();

    await expect(registerPage.planHeading).toBeVisible();
    await expect(registerPage.starterPlanButton).toBeVisible();
    await expect(registerPage.continueButton).toBeVisible();
    await registerPage.continueFromStarterPlan();
    await expect(registerPage.heading).toBeVisible();
  });

  test('enforces required institute, owner, email, mobile, password, and confirmation fields', async ({ registerPage }) => {
    await registerPage.submit();

    for (const input of [
      registerPage.instituteInput,
      registerPage.ownerNameInput,
      registerPage.emailInput,
      registerPage.mobileInput,
      registerPage.passwordInput,
      registerPage.confirmPasswordInput,
    ]) {
      expect(await input.evaluate((element: HTMLInputElement) => element.validity.valueMissing)).toBe(true);
    }
  });

  test('rejects invalid email format', async ({ registerPage }) => {
    await registerPage.emailInput.fill('not-an-email');
    expect(await registerPage.emailInput.evaluate((element: HTMLInputElement) => element.validity.typeMismatch)).toBe(true);
  });

  test('rejects passwords shorter than eight characters', async ({ registerPage }) => {
    await registerPage.passwordInput.fill('Abc1234');
    expect(await registerPage.passwordInput.evaluate((input: HTMLInputElement) => input.validity.tooShort)).toBe(true);
  });

  test('accepts a password at the eight-character minimum', async ({ registerPage }) => {
    await registerPage.passwordInput.fill('Abc12345');
    expect(await registerPage.passwordInput.evaluate((input: HTMLInputElement) => input.checkValidity())).toBe(true);
  });

  test.fixme(
    'requires a ten-digit mobile number',
    async ({ registerPage }) => {
      // A type="tel" input does not enforce digit count natively; submitting could create an account.
      await registerPage.mobileInput.fill('987654321');
      expect(await registerPage.mobileInput.evaluate((input: HTMLInputElement) => input.checkValidity())).toBe(false);
    },
  );

  test('navigates to login', async ({ page, registerPage }) => {
    await registerPage.openLogin();

    await expect(page).toHaveURL(/\/login$/);
  });

  test('supports a mobile viewport without horizontal overflow', async ({ page, registerPage }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await registerPage.openDetails();

    expect(await registerPage.hasHorizontalOverflow()).toBe(false);
  });
});
