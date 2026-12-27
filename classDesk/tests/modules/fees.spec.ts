import { expect, test } from '../../fixtures/fixture';
import { hasAuthState } from '../../config/auth-credentials';

test.describe('Fees module', () => {
  test('opens the fees module and shows student search', async ({ page, feesPage, testData }) => {
    await feesPage.open();

    await expect(page).toHaveURL(new RegExp(testData.fees.expected.routePattern));
    await expect.poll(() => feesPage.heading.isVisible()).toBe(testData.fees.expected.listPage.headingVisible);
    await expect.poll(() => feesPage.studentSearchInput.isVisible()).toBe(
      testData.fees.expected.listPage.studentSearchVisible,
    );
  });

  test('opens the payment form without recording a payment', async ({ feesPage, testData }) => {
    await feesPage.open();
    await expect.poll(() => feesPage.heading.isVisible()).toBe(testData.fees.expected.paymentForm.headingVisible);
    test.skip(
      (await feesPage.collectButtons.count()) === 0,
      testData.fees.skipReasons.noCollectibleBalance,
    );
    await feesPage.openCollectionForm();

    await expect.poll(() => feesPage.amountInput.isVisible()).toBe(
      testData.fees.expected.paymentForm.amountInputVisible,
    );
    await expect.poll(() => feesPage.recordPaymentButton.isVisible()).toBe(
      testData.fees.expected.paymentForm.recordPaymentButtonVisible,
    );
  });
});
