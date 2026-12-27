import { expect, test } from '../../fixtures/fixture';

test.describe('Branches module', () => {
  test('opens and closes the branch form without saving', async ({ page, branchesPage, testData }) => {
    await branchesPage.open();

    await expect(page).toHaveURL(new RegExp(testData.branches.expected.routePattern));
    await expect(branchesPage.heading).toBeVisible();
    await expect(branchesPage.exportButton).toBeVisible();
    await expect(branchesPage.importButton).toBeVisible();

    await branchesPage.openAddBranchForm();
    await expect(branchesPage.branchNameInput).toBeVisible();
    await expect(branchesPage.addressInput).toBeVisible();
    await branchesPage.closeAddBranchForm();
    await expect(branchesPage.addBranchButton).toBeVisible();
  });

  test(
    'creates two branches and validates their saved details',
    async ({ browserName, page, branchesPage, testData }) => {
      test.skip(
        browserName !== 'chromium',
        testData.branches.skipReasons.nonChromium,
      );

      await branchesPage.open();
      await expect(page).toHaveURL(new RegExp(testData.branches.expected.routePattern));

      for (const branch of testData.branches.records) {
        const branchName = branchesPage.branchDetail(branch.name);
        if ((await branchName.count()) === 0) {
          await branchesPage.createBranch(branch.name, branch.address);
        }

        await expect(branchName).toBeVisible();
        await expect(branchesPage.branchDetail(branch.address)).toBeVisible();
      }
    },
  );
});
