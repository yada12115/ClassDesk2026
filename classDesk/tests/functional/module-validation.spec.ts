import { Locator } from '@playwright/test';
import { expect, test } from '../../fixtures/fixture';
import { authStatePath, hasAuthState } from '../../config/auth-credentials';
import type { PageObjects } from '../../fixtures/fixture';
const emptyStorageState = { cookies: [], origins: [] };

type Scenario = {
  name: string;
  value: string;
  validity?: boolean;
  validation?: 'application';
  expectedValue?: string;
  passwordValue?: string;
};

type FieldGroup = {
  module: string;
  field: string;
  route: PageRoute;
  kind: 'input' | 'textarea' | 'select' | 'rating';
  locate: (pages: PageObjects) => Locator;
  prepare?: (pages: PageObjects) => Promise<void>;
  multiple?: { offset: number; step: number };
  scenarios: Scenario[];
};

const requiredTextCases: Scenario[] = [
  { name: 'accepts an ordinary value', value: 'QA Sample' },
  { name: 'accepts a short boundary value', value: 'A' },
  { name: 'accepts Unicode text', value: 'विद्यालय QA' },
  { name: 'accepts punctuation', value: "O'Brien & Sons" },
  { name: 'rejects an empty value', value: '', validity: false },
  { name: 'rejects whitespace-only text', value: '   ', validity: false, validation: 'application' },
];

const optionalTextCases: Scenario[] = [
  { name: 'accepts an ordinary value', value: 'QA Sample' },
  { name: 'accepts Unicode text', value: 'विद्यालय QA' },
  { name: 'accepts punctuation', value: "O'Brien & Sons" },
  { name: 'preserves surrounding spaces', value: '  North Hall  ' },
  { name: 'accepts an empty value', value: '' },
  { name: 'accepts a long value', value: 'A'.repeat(250) },
];

const emailCases: Scenario[] = [
  { name: 'accepts a standard address', value: 'qa.valid@example.com', validity: true },
  { name: 'accepts a plus-address', value: 'qa+suite@example.com', validity: true },
  { name: 'accepts uppercase characters', value: 'QA.Team@Example.COM', validity: true },
  { name: 'rejects a missing at-sign', value: 'invalid-address', validity: false },
  { name: 'rejects a missing domain', value: 'qa@', validity: false },
  { name: 'rejects an empty value', value: '', validity: false },
];

const loginPasswordCases: Scenario[] = [
  { name: 'accepts an ordinary password', value: 'ClassDeskPass123!' },
  { name: 'accepts punctuation', value: 'P@ssword-123' },
  { name: 'accepts a long password', value: 'A'.repeat(128) },
  { name: 'preserves spaces', value: ' Password 123 ' },
  { name: 'rejects an empty value', value: '', validity: false },
  { name: 'accepts a short non-empty password', value: 'x' },
];

const registrationPasswordCases: Scenario[] = [
  { name: 'accepts the eight-character minimum', value: 'Abc12345', validity: true },
  { name: 'accepts a longer password', value: 'A'.repeat(128), validity: true },
  { name: 'accepts punctuation', value: 'Abc!@#$123', validity: true },
  { name: 'rejects a seven-character password', value: 'Abc1234', validity: false },
  { name: 'rejects an empty value', value: '', validity: false },
  { name: 'rejects a short whitespace-only value', value: '        ', validity: false, validation: 'application' },
];

const confirmationCases: Scenario[] = [
  { name: 'accepts a matching password', value: 'Abc12345', validity: true },
  { name: 'accepts a matching longer password', value: 'LongPass123!', validity: true },
  { name: 'accepts matching punctuation', value: 'Abc!@#$123', validity: true },
  {
    name: 'rejects a mismatched password',
    value: 'Abc54321',
    passwordValue: 'Abc12345',
    validity: false,
    validation: 'application',
  },
  { name: 'rejects an empty value', value: '', passwordValue: 'Abc12345', validity: false },
  {
    name: 'rejects whitespace-only confirmation',
    value: '        ',
    passwordValue: 'Abc12345',
    validity: false,
    validation: 'application',
  },
];

const numberCases: Scenario[] = [
  { name: 'accepts a typical whole amount', value: '12000', validity: true },
  { name: 'accepts the minimum non-negative amount', value: '0', validity: true },
  { name: 'accepts a one-unit amount', value: '1', validity: true },
  { name: 'rejects a negative amount', value: '-1', validity: false },
  { name: 'rejects a fractional amount', value: '1.5', validity: false },
  { name: 'rejects an empty amount', value: '', validity: false },
];

const dateCases: Scenario[] = [
  { name: 'accepts a normal calendar date', value: '2026-01-15', validity: true },
  { name: 'accepts a leap-day date', value: '2024-02-29', validity: true },
  { name: 'accepts a year-end date', value: '2026-12-31', validity: true },
  { name: 'accepts a past date', value: '2020-01-01', validity: true },
  { name: 'accepts a future date', value: '2030-01-01', validity: true },
  { name: 'rejects an empty date', value: '', validity: false },
];

function selectCases(indices: number[]): Scenario[] {
  return indices.map((value, index) => ({
    name: `selects available option ${index + 1}`,
    value: String(value),
  }));
}

type PageRoute =
  | '/login'
  | '/forgot-password'
  | '/register'
  | '/dashboard'
  | '/branches'
  | '/students'
  | '/attendance'
  | '/reports'
  | '/fees'
  | '/feedback'
  | '/promotion';

const pageForRoute: Record<PageRoute, (pages: PageObjects) => { open(): Promise<void> }> = {
  '/login': pages => pages.loginPage,
  '/forgot-password': pages => pages.forgotPasswordPage,
  '/register': pages => pages.registerPage,
  '/dashboard': pages => pages.dashboardPage,
  '/branches': pages => pages.branchesPage,
  '/students': pages => pages.studentsPage,
  '/attendance': pages => pages.attendancePage,
  '/reports': pages => pages.reportsPage,
  '/fees': pages => pages.feesPage,
  '/feedback': pages => pages.feedbackPage,
  '/promotion': pages => pages.promotionPage,
};

async function openRegistrationDetails(pages: PageObjects): Promise<void> {
  await pages.registerPage.openDetails();
}

async function openBranchForm(pages: PageObjects): Promise<void> {
  await pages.branchesPage.openAddBranchForm();
}

async function openStudentForm(pages: PageObjects): Promise<void> {
  await pages.studentsPage.openAddStudentForm();
}

async function openFeedbackForm(pages: PageObjects): Promise<void> {
  await pages.feedbackPage.openAddFeedbackForm();
}

function field(
  module: string,
  fieldName: string,
  route: PageRoute,
  kind: FieldGroup['kind'],
  locate: FieldGroup['locate'],
  scenarios: Scenario[],
  options: Pick<FieldGroup, 'prepare' | 'multiple'> = {},
): FieldGroup {
  return { module, field: fieldName, route, kind, locate, scenarios, ...options };
}

const groups: FieldGroup[] = [
  field('Login', 'Email', '/login', 'input', pages => pages.loginPage.emailInput, emailCases),
  field('Login', 'Password', '/login', 'input', pages => pages.loginPage.passwordInput, loginPasswordCases),
  field('Forgot password', 'Email', '/forgot-password', 'input', pages => pages.forgotPasswordPage.emailInput, emailCases),
  field(
    'Registration',
    'Institute name',
    '/register',
    'input',
    pages => pages.registerPage.instituteInput,
    requiredTextCases,
    { prepare: openRegistrationDetails },
  ),
  field(
    'Registration',
    'Owner name',
    '/register',
    'input',
    pages => pages.registerPage.ownerNameInput,
    requiredTextCases,
    { prepare: openRegistrationDetails },
  ),
  field(
    'Registration',
    'Admin email',
    '/register',
    'input',
    pages => pages.registerPage.emailInput,
    emailCases,
    { prepare: openRegistrationDetails },
  ),
  field(
    'Registration',
    'Mobile number',
    '/register',
    'input',
    pages => pages.registerPage.mobileInput,
    [
      { name: 'accepts a ten-digit mobile number', value: '9876543210', validity: true },
      { name: 'accepts another ten-digit mobile number', value: '7001234567', validity: true },
      { name: 'rejects a nine-digit mobile number', value: '987654321', validity: false, validation: 'application' },
      {
        name: 'rejects an eleven-digit mobile number',
        value: '98765432101',
        validity: false,
        validation: 'application',
      },
      { name: 'rejects alphabetic characters', value: 'abcdefghij', validity: false, validation: 'application' },
      { name: 'rejects an empty value', value: '', validity: false },
    ],
    { prepare: openRegistrationDetails },
  ),
  field(
    'Registration',
    'Password',
    '/register',
    'input',
    pages => pages.registerPage.passwordInput,
    registrationPasswordCases,
    { prepare: openRegistrationDetails },
  ),
  field(
    'Registration',
    'Confirm password',
    '/register',
    'input',
    pages => pages.registerPage.confirmPasswordInput,
    confirmationCases,
    { prepare: openRegistrationDetails },
  ),
  field(
    'Dashboard',
    'Branch filter',
    '/dashboard',
    'select',
    pages => pages.dashboardPage.branchFilter,
    selectCases([0, 1, 2, 3, 1, 2]),
  ),
  field(
    'Branches',
    'Branch name',
    '/branches',
    'input',
    pages => pages.branchesPage.branchNameInput,
    requiredTextCases,
    { prepare: openBranchForm },
  ),
  field(
    'Branches',
    'Address (optional)',
    '/branches',
    'input',
    pages => pages.branchesPage.addressInput,
    optionalTextCases,
    { prepare: openBranchForm },
  ),
  field(
    'Students',
    'Full name',
    '/students',
    'input',
    pages => pages.studentsPage.fullNameInput,
    requiredTextCases,
    { prepare: openStudentForm },
  ),
  field(
    'Students',
    'Standard',
    '/students',
    'input',
    pages => pages.studentsPage.standardInput,
    requiredTextCases,
    { prepare: openStudentForm },
  ),
  field(
    'Students',
    'Mobile (10 digits)',
    '/students',
    'input',
    pages => pages.studentsPage.mobileInput,
    [
      { name: 'accepts a ten-digit mobile number', value: '9876543210', validity: true },
      { name: 'accepts another ten-digit mobile number', value: '7001234567', validity: true },
      { name: 'rejects a nine-digit mobile number', value: '987654321', validity: false, validation: 'application' },
      {
        name: 'rejects an eleven-digit mobile number',
        value: '98765432101',
        validity: false,
        validation: 'application',
      },
      { name: 'rejects alphabetic characters', value: 'abcdefghij', validity: false, validation: 'application' },
      { name: 'rejects an empty value', value: '', validity: false },
    ],
    { prepare: openStudentForm },
  ),
  field(
    'Students',
    'Fee this year',
    '/students',
    'input',
    pages => pages.studentsPage.feeInput,
    numberCases,
    { prepare: openStudentForm },
  ),
  field(
    'Students',
    'Branch',
    '/students',
    'select',
    pages => pages.studentsPage.branchSelect,
    [
      { name: 'requires a branch selection', value: '__blank__', validity: false },
      ...selectCases([1, 2, 3, 1, 2]),
    ],
    { prepare: openStudentForm },
  ),
  field('Attendance', 'Date', '/attendance', 'input', pages => pages.attendancePage.dateInput, dateCases),
  field(
    'Reports',
    'Year',
    '/reports',
    'select',
    pages => pages.reportsPage.yearFilter,
    selectCases([0, 1, 2, 3, 4, 5]),
  ),
  field(
    'Reports',
    'Month',
    '/reports',
    'select',
    pages => pages.reportsPage.monthFilter,
    selectCases([0, 1, 2, 3, 4, 5]),
  ),
  field(
    'Reports',
    'Sort order',
    '/reports',
    'select',
    pages => pages.reportsPage.sortFilter,
    selectCases([0, 1, 0, 1, 0, 1]),
  ),
  field(
    'Fees',
    'Student search',
    '/fees',
    'input',
    pages => pages.feesPage.studentSearchInput,
    optionalTextCases,
  ),
  field(
    'Fees',
    'Collection amount',
    '/fees',
    'input',
    pages => pages.feesPage.amountInput,
    [
      { name: 'accepts a typical positive amount', value: '1000', validity: true },
      { name: 'accepts the one-unit minimum', value: '1', validity: true },
      { name: 'rejects zero', value: '0', validity: false },
      { name: 'rejects a negative amount', value: '-1', validity: false },
      { name: 'rejects a fractional amount', value: '1.5', validity: false },
      { name: 'rejects an amount above the outstanding balance', value: '999999999', validity: false },
    ],
    {
      prepare: async pages => pages.feesPage.openCollectionForm(),
    },
  ),
  field(
    'Feedback',
    'Feedback list search',
    '/feedback',
    'input',
    pages => pages.feedbackPage.listSearchInput,
    optionalTextCases,
  ),
  field(
    'Feedback',
    'Student search',
    '/feedback',
    'input',
    pages => pages.feedbackPage.studentSearchInput,
    optionalTextCases,
    { prepare: openFeedbackForm },
  ),
  field(
    'Feedback',
    'Student selection',
    '/feedback',
    'select',
    pages => pages.feedbackPage.studentSelect,
    [
      { name: 'requires a student selection', value: '__blank__', validity: false },
      ...selectCases([1, 2, 3, 1, 2]),
    ],
    { prepare: openFeedbackForm },
  ),
  field(
    'Feedback',
    'Category',
    '/feedback',
    'select',
    pages => pages.feedbackPage.categorySelect,
    selectCases([0, 1, 2, 3, 4, 0]),
    { prepare: openFeedbackForm },
  ),
  field(
    'Feedback',
    'Message',
    '/feedback',
    'textarea',
    pages => pages.feedbackPage.messageInput,
    [
      { name: 'accepts ordinary feedback', value: 'Good progress this week.' },
      { name: 'accepts punctuation', value: "Great work, student's effort is improving!" },
      { name: 'accepts Unicode text', value: 'विद्यालय में अच्छा काम।' },
      { name: 'rejects an empty message', value: '', validity: false },
      { name: 'rejects whitespace-only feedback', value: '   ', validity: false, validation: 'application' },
      { name: 'enforces the 1,000-character limit', value: 'M'.repeat(1001), expectedValue: 'M'.repeat(1000) },
    ],
    { prepare: openFeedbackForm },
  ),
  field(
    'Feedback',
    'Rating',
    '/feedback',
    'rating',
    pages => pages.feedbackPage.firstStarButton,
    [
      { name: 'exposes the one-star option', value: '1' },
      { name: 'exposes the two-star option', value: '2' },
      { name: 'exposes the three-star option', value: '3' },
      { name: 'exposes the four-star option', value: '4' },
      { name: 'exposes the five-star option', value: '5' },
      { name: 'keeps the minimum option available', value: '1' },
    ],
    { prepare: openFeedbackForm },
  ),
  field(
    'Promotion',
    'Promote-to standard',
    '/promotion',
    'input',
    pages => pages.promotionPage.promoteToInputs,
    requiredTextCases,
    { multiple: { offset: 0, step: 1 } },
  ),
  field(
    'Promotion',
    'New fee',
    '/promotion',
    'input',
    pages => pages.promotionPage.feeInputs,
    numberCases,
    { multiple: { offset: 0, step: 2 } },
  ),
  field(
    'Promotion',
    'Fee if repeating',
    '/promotion',
    'input',
    pages => pages.promotionPage.feeInputs,
    numberCases,
    { multiple: { offset: 1, step: 2 } },
  ),
  field(
    'Promotion',
    'Student disposition',
    '/promotion',
    'select',
    pages => pages.promotionPage.dispositionSelect,
    selectCases([0, 1, 2, 0, 1, 2]),
  ),
];

async function exerciseField(pages: PageObjects, group: FieldGroup, scenario: Scenario): Promise<void> {
  await pageForRoute[group.route](pages).open();
  if (group.prepare) {
    await group.prepare(pages);
  }

  const control = group.locate(pages);
  await expect(control.first()).toBeVisible();
  let validityControl = control.first();

  if (group.kind === 'select') {
    if (scenario.value !== '__blank__') {
      const optionIndex = Number(scenario.value);
      await control.selectOption({ index: optionIndex });
      await expect
        .poll(() => control.evaluate(element => (element as HTMLSelectElement).selectedIndex))
        .toBe(optionIndex);
    }
  } else if (group.kind === 'rating') {
    const rating = pages.feedbackPage.ratingButton(Number(scenario.value));
    await expect(rating).toBeVisible();
    await rating.click();
    await expect(rating).toBeEnabled();
  } else {
    if (group.module === 'Registration' && group.field === 'Confirm password') {
      await pages.registerPage.passwordInput.fill(scenario.passwordValue ?? scenario.value);
    }
    const targetCount = group.multiple ? await control.count() : 1;
    const targetIndices = group.multiple
      ? Array.from({ length: targetCount }, (_, index) => index).filter(
          index => index >= group.multiple!.offset && (index - group.multiple!.offset) % group.multiple!.step === 0,
        )
      : [0];
    expect(targetIndices.length).toBeGreaterThan(0);
    for (const index of targetIndices) {
      const target = group.multiple ? control.nth(index) : control.first();
      await target.fill(scenario.value);
      await expect(target).toHaveValue(scenario.expectedValue ?? scenario.value);
    }
    validityControl = control.nth(targetIndices[0]);
  }

  if (scenario.validity !== undefined) {
    const valid = await validityControl.evaluate(element => {
      if (
        element instanceof HTMLInputElement ||
        element instanceof HTMLTextAreaElement ||
        element instanceof HTMLSelectElement
      ) {
        return element.checkValidity();
      }
      return null;
    });
    expect(valid).toBe(scenario.validity);
  }
}

const publicGroups = groups.filter(group => ['Login', 'Forgot password', 'Registration'].includes(group.module));
const authenticatedGroups = groups.filter(group => !['Login', 'Forgot password', 'Registration'].includes(group.module));

test.describe('Public account field validation', () => {
  test.use({ storageState: emptyStorageState });

  for (const group of publicGroups) {
    for (const scenario of group.scenarios) {
      test(`${group.module} / ${group.field} / ${scenario.name}`, async ({ pageObjects }) => {
        if (scenario.validation === 'application') {
          test.fixme(true, 'This rule is not exposed through native validity; submitting forms is intentionally avoided.');
        }
        await exerciseField(pageObjects, group, scenario);
      });
    }
  }
});

test.describe('Authenticated module field validation', () => {
  test.use({ storageState: hasAuthState ? authStatePath : emptyStorageState });
  test.skip(!hasAuthState, 'Provide credentials once or a saved Playwright storage state.');

  for (const group of authenticatedGroups) {
    for (const scenario of group.scenarios) {
      test(`${group.module} / ${group.field} / ${scenario.name}`, async ({ pageObjects }) => {
        if (scenario.validation === 'application') {
          test.fixme(true, 'This rule is not exposed through native validity; submitting forms is intentionally avoided.');
        }
        await exerciseField(pageObjects, group, scenario);
      });
    }
  }
});

test.describe('Focused validation edge cases', () => {
  test.use({ storageState: emptyStorageState });

  test('Registration requires institute, email, password, and confirmation', async ({ registerPage }) => {
    await registerPage.openDetails();
    await registerPage.submit();
    for (const input of [
      registerPage.instituteInput,
      registerPage.ownerNameInput,
      registerPage.emailInput,
      registerPage.mobileInput,
      registerPage.passwordInput,
      registerPage.confirmPasswordInput,
    ]) {
      expect(await input.evaluate(element => element instanceof HTMLInputElement && element.validity.valueMissing)).toBe(true);
    }
  });

  test('Login email rejects embedded whitespace', async ({ loginPage }) => {
    await loginPage.open();
    const email = loginPage.emailInput;
    await email.fill('qa user@example.com');
    expect(await email.evaluate(element => element instanceof HTMLInputElement && !element.checkValidity())).toBe(true);
  });
});
