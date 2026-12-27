import { expect, test } from '../../fixtures/fixture';

test.describe('Promotion module', () => {
  test('shows editable promotion values without applying the new year', async ({ page, promotionPage }) => {
    await promotionPage.open();

    await expect(page).toHaveURL(/\/promotion$/);
    await expect(promotionPage.heading).toBeVisible();
    await expect(promotionPage.promoteToInputs.first()).toBeVisible();
    await expect(promotionPage.feeInputs.first()).toBeVisible();
    await expect(promotionPage.applyPromotionButton).toBeVisible();
  });
});
