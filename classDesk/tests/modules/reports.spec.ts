import { expect, test } from '../../fixtures/fixture';

test.describe('Reports module', () => {
  test('shows the report filters', async ({ page, reportsPage }) => {
    await reportsPage.open();

    await expect(page).toHaveURL(/\/reports$/);
    await expect(reportsPage.heading).toBeVisible();
    await expect(reportsPage.filters).toHaveCount(4);
  });
});
