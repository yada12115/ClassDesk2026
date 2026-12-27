import { test as base, expect } from '@playwright/test';
import { AttendancePage } from '../pages/modules/attendance.page';
import { BranchesPage } from '../pages/modules/branches.page';
import { DashboardPage } from '../pages/modules/dashboard.page';
import { FeedbackPage } from '../pages/modules/feedback.page';
import { FeesPage } from '../pages/modules/fees.page';
import { PromotionPage } from '../pages/modules/promotion.page';
import { ReportsPage } from '../pages/modules/reports.page';
import { StudentsPage } from '../pages/modules/students.page';
import { ForgotPasswordPage } from '../pages/auth/forgot-password.page';
import { LoginPage } from '../pages/auth/login.page';
import { RegisterPage } from '../pages/auth/register.page';
import branchesTestData from '../test-data/modules/branches.json';
import feesTestData from '../test-data/modules/fees.json';
import studentsTestData from '../test-data/modules/students.json';

export type PageObjects = {
  attendancePage: AttendancePage;
  branchesPage: BranchesPage;
  dashboardPage: DashboardPage;
  feedbackPage: FeedbackPage;
  feesPage: FeesPage;
  forgotPasswordPage: ForgotPasswordPage;
  loginPage: LoginPage;
  promotionPage: PromotionPage;
  registerPage: RegisterPage;
  reportsPage: ReportsPage;
  studentsPage: StudentsPage;
};

export type PageFixtures = PageObjects & {
  pageObjects: PageObjects;
  testData: {
    branches: typeof branchesTestData;
    fees: typeof feesTestData;
    students: typeof studentsTestData;
  };
};

export const test = base.extend<PageFixtures>({
  attendancePage: async ({ page }, use) => use(new AttendancePage(page)),
  branchesPage: async ({ page }, use) => use(new BranchesPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  feedbackPage: async ({ page }, use) => use(new FeedbackPage(page)),
  feesPage: async ({ page }, use) => use(new FeesPage(page)),
  forgotPasswordPage: async ({ page }, use) => use(new ForgotPasswordPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  promotionPage: async ({ page }, use) => use(new PromotionPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  reportsPage: async ({ page }, use) => use(new ReportsPage(page)),
  studentsPage: async ({ page }, use) => use(new StudentsPage(page)),
  testData: async ({}, use) =>
    use({
      branches: branchesTestData,
      fees: feesTestData,
      students: studentsTestData,
    }),
  pageObjects: async (
    {
      attendancePage,
      branchesPage,
      dashboardPage,
      feedbackPage,
      feesPage,
      forgotPasswordPage,
      loginPage,
      promotionPage,
      registerPage,
      reportsPage,
      studentsPage,
    },
    use,
  ) =>
    use({
      attendancePage,
      branchesPage,
      dashboardPage,
      feedbackPage,
      feesPage,
      forgotPasswordPage,
      loginPage,
      promotionPage,
      registerPage,
      reportsPage,
      studentsPage,
    }),
});

export { expect };
