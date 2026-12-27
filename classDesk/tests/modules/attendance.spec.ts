import { expect, test } from '../../fixtures/fixture';

test.describe('Attendance module', () => {
  test('shows attendance controls without changing attendance', async ({ page, attendancePage }) => {
    await attendancePage.open();

    await expect(page).toHaveURL(/\/attendance$/);
    await expect(attendancePage.heading).toBeVisible();
    await expect(attendancePage.dateInput).toBeVisible();
    await expect(attendancePage.allPresentButton).toBeVisible();
    await expect(attendancePage.allAbsentButton).toBeVisible();
    await expect(attendancePage.saveAttendanceButton).toBeVisible();
  });
});
