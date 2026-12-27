# ClassDesk test plan

The current application requirements and detailed module cases are maintained in:

- [requirements.md](./requirements.md)
- [test-cases.md](./test-cases.md)

No Jira story or issue ID was supplied, so this plan follows the existing application requirements and the live pages inspected. The public account flow is login, forgot password, and registration. Registration first presents a plan-selection step, then collects institute name, owner name, email, mobile number, password, confirmation, and call-verification consent. Authenticated navigation exposes Dashboard, Branches, Students, Attendance, Reports, Fees, Feedback, and Promotion.

Page fixtures are in `fixtures/`; page objects are grouped under `pages/auth/` and `pages/modules/`. Tests are grouped under `tests/auth/`, `tests/functional/`, and `tests/modules/`. Module test data is in `test-data/modules/`, with auth test data in `test-data/auth/`. The Branches and Students suites create fixed QA data idempotently; other module workflows remain non-mutating. Tests use the shared `playwright/.auth/user.json` storage state and open module URLs directly. The non-submitting field-validation matrix is `tests/functional/module-validation.spec.ts`. Copy `.env.example` to the ignored `.env` file, select DEV/QA/UAT/PROD, and set credentials only when creating or refreshing storage state; credentials and saved state must not be committed.
