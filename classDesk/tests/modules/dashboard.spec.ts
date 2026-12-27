import { expect, test } from '../../fixtures/fixture';

test.describe('Dashboard module', () => {
  test('opens the dashboard and shows its branch filter and logout control', async ({ page, dashboardPage }) => {
    await dashboardPage.open();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.heading).toBeVisible();
    await expect(dashboardPage.branchFilter).toBeVisible();
    await expect(dashboardPage.logoutButton).toBeVisible();
  });

  test('matches dashboard student and fee totals to each branch summary', async ({ dashboardPage }) => {
    await dashboardPage.open();
    await expect(dashboardPage.branchDataState).toBeVisible();

    const branchSummaries = await dashboardPage.readBranchSummaries();
    if (branchSummaries.length === 0) {
      await expect.poll(() => dashboardPage.readStudentCount()).toBe(0);
      await expect.poll(() => dashboardPage.readCollectedFees()).toBe(0);
      await expect.poll(() => dashboardPage.readPendingFees()).toBe(0);
      return;
    }

    expect(branchSummaries.reduce((total, branch) => total + branch.studentCount, 0)).toBe(
      await dashboardPage.readStudentCount(),
    );
    expect(branchSummaries.reduce((total, branch) => total + branch.collectedFees, 0)).toBe(
      await dashboardPage.readCollectedFees(),
    );
    expect(branchSummaries.reduce((total, branch) => total + branch.pendingFees, 0)).toBe(
      await dashboardPage.readPendingFees(),
    );

    for (const branch of branchSummaries) {
      await dashboardPage.selectBranch(branch.name);
      await expect.poll(() => dashboardPage.readStudentCount()).toBe(branch.studentCount);
      await expect.poll(() => dashboardPage.readCollectedFees()).toBe(branch.collectedFees);
      await expect.poll(() => dashboardPage.readPendingFees()).toBe(branch.pendingFees);
    }
  });
});
