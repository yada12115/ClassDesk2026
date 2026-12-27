import { expect, test } from '../../fixtures/fixture';

test.describe('Students module', () => {
  test('opens the student form without saving', async ({ page, studentsPage, testData }) => {
    await studentsPage.open();

    await expect(page).toHaveURL(new RegExp(testData.students.expected.routePattern));
    await expect(studentsPage.heading).toBeVisible();
    await expect(studentsPage.searchInput).toBeVisible();
    await expect(studentsPage.exportButton).toBeVisible();
    await expect(studentsPage.importButton).toBeVisible();

    await studentsPage.openAddStudentForm();
    await expect(studentsPage.fullNameInput).toBeVisible();
    await expect(studentsPage.standardInput).toBeVisible();
    await expect(studentsPage.mobileInput).toBeVisible();
    await expect(studentsPage.feeInput).toBeVisible();
    await expect(studentsPage.saveStudentButton).toBeVisible();
  });

  test(
    'creates ten students across two branches, validates their details, and searches each one',
    async ({ browserName, page, studentsPage, testData }) => {
      test.skip(
        browserName !== 'chromium',
        testData.students.skipReasons.nonChromium,
      );

      await studentsPage.open();
      await expect(page).toHaveURL(new RegExp(testData.students.expected.routePattern));

      for (const student of testData.students.records) {
        const branch = testData.branches.records[student.branchIndex];
        if (!branch) {
          throw new Error(`No branch test data found at index ${student.branchIndex}.`);
        }

        await studentsPage.searchStudent(student.fullName);
        if ((await studentsPage.studentRecord(student.fullName).count()) === 0) {
          await studentsPage.searchStudent('');
          await studentsPage.createStudent({
            fullName: student.fullName,
            standard: student.standard,
            mobile: student.mobile,
            fee: student.fee,
            branchName: branch.name,
          });
        }

        await studentsPage.searchStudent(student.fullName);
        const studentRecord = studentsPage.studentRecord(student.fullName);
        await expect(studentRecord).toHaveCount(1);
        await expect(studentRecord).toContainText(student.fullName);
        await expect(studentRecord).toContainText(student.standard);
        await expect(studentRecord).toContainText(student.mobile);
        await expect(studentRecord).toContainText(student.displayFee);
        await expect(studentRecord).toContainText(branch.name);
      }
    },
  );
});
