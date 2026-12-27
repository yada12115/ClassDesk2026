# ClassDesk application requirements

## Scope and evidence

Target: `https://app.classsupport.in`

The authenticated application navigation observed during this review contains Dashboard, Branches, Students, Attendance, Reports, Fees, Feedback, and Promotion. Public account flows include login, forgot password, and institute registration. The requirements below distinguish directly observed behavior from validation criteria that the regression suite is intended to enforce.

No branch, student, attendance, fee, feedback, or promotion changes were saved during exploration. Tests remain non-mutating except the Branches create-and-verify scenario and the Students create-and-search scenario, which create QA records; other module tests must not activate create/save/record/apply actions.

## Functional requirements

| ID | Module | Requirement |
|---|---|---|
| AUTH-01 | Login | Email and password are required; email must be a syntactically valid email address. |
| AUTH-02 | Login | Password is masked and a valid account can open the dashboard. Invalid credentials remain on login and show a useful error. |
| AUTH-03 | Password reset | Email is required and must be a valid email address. The page provides a route back to login. |
| AUTH-04 | Registration | After plan selection, institute name, owner name, admin email, mobile, password, and confirmation are required. |
| AUTH-05 | Registration | Admin email must be valid; mobile must contain exactly 10 digits; password must be at least eight characters; confirmation must match. |
| AUTH-06 | Registration | Client-side validation must block submission when required values are absent or whitespace-only. |
| NAV-01 | Dashboard | Authenticated navigation exposes the modules listed above; branch-level student counts, collected fees, and pending fees reconcile with dashboard totals and respond to branch selection. |
| BR-01 | Branches | Branch name is required; address is optional. Name/address values are displayed as text, not interpreted as markup. |
| ST-01 | Students | Full name, standard, 10-digit mobile, non-negative whole-number fee, and branch are validated before save. |
| AT-01 | Attendance | The date control requires a valid calendar date. Attendance changes are not persisted by validation tests. |
| RP-01 | Reports | Year, month, and sort filters accept only options exposed by the UI. |
| FEE-01 | Fees | Search is optional. A collected amount must be a positive whole number and cannot exceed the displayed outstanding balance. |
| FB-01 | Feedback | Student, category, rating (1–5), and message are validated; message length is limited to 1,000 characters. |
| PR-01 | Promotion | Each next-standard value is required; new and repeat fees are non-negative whole numbers. Student disposition is limited to Promote, Repeat same standard, or Leaving. |
| UX-01 | All modules | Inputs retain ordinary supported text (including punctuation and Unicode) without accidental normalization. |
| UX-02 | All modules | Invalid values produce visible, field-associated validation and do not submit. |
| SEC-01 | All modules | User-entered text is rendered as text; validation tests do not create or alter production records. |

## Validation status

The login and registration pages visibly expose required/email/password constraints. The registration mobile input is `type=tel` with a 14-character maximum but no 10-digit pattern; short and alphabetic values currently pass native validity. The fee collection dialog exposes a numeric amount with a minimum of 1. Several other business rules (for example matching passwords, whitespace-only names, fee upper bounds, and promotion constraints) remain acceptance requirements and are not confirmed by the inspected UI.

The workspace is a Playwright test harness rather than the application source. Consequently, this change defines executable acceptance tests and does not change application-side validators.

## Test safety and credentials

- Use `CLASSDESK_EMAIL` and `CLASSDESK_PASSWORD` environment variables for an authorized test account. Do not commit credentials or browser storage state.
- `CLASSDESK_ENV` selects DEV, QA, UAT, or PROD. Set the corresponding `CLASSDESK_BASE_URL_<ENV>` in `.env`; `CLASSDESK_BASE_URL` remains a compatibility override.
- Authenticated module cases are skipped when credentials are not configured.
- The validation matrix never submits add, save, payment, attendance, feedback, or promotion forms.
- Avoid running against production with a shared account if the account owner has not authorized read-only testing.
