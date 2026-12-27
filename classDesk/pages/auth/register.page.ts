import { Locator, Page } from '@playwright/test';
import { PlaywrightUtil } from '../../utils/playwright.util';

export class RegisterPage {
  readonly planHeading: Locator;
  readonly heading: Locator;
  readonly instituteInput: Locator;
  readonly ownerNameInput: Locator;
  readonly emailInput: Locator;
  readonly mobileInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly agreementCheckbox: Locator;
  readonly starterPlanButton: Locator;
  readonly continueButton: Locator;
  readonly changePlanButton: Locator;
  readonly createAccountButton: Locator;
  readonly loginLink: Locator;
  private readonly playwright: PlaywrightUtil;

  constructor(page: Page) {
    this.playwright = new PlaywrightUtil(page);
    this.planHeading = this.playwright.getByRole('heading', 'Choose your plan');
    this.heading = this.playwright.getByRole('heading', 'Your details');
    this.instituteInput = this.playwright.getByRole('textbox', 'Institute name');
    this.ownerNameInput = this.playwright.getByRole('textbox', 'Owner name');
    this.emailInput = this.playwright.getByRole('textbox', 'Email');
    this.mobileInput = this.playwright.getByRole('textbox', 'Mobile number');
    this.passwordInput = this.playwright.locator('#p');
    this.confirmPasswordInput = this.playwright.locator('#c');
    this.agreementCheckbox = this.playwright.getByRole(
      'checkbox',
      'I agree that Class Support may call me on this number to verify my institute.',
    );
    this.starterPlanButton = this.playwright.getByRole('button', 'Starter');
    this.continueButton = this.playwright.getByRole('button', 'Continue');
    this.changePlanButton = this.playwright.getByRole('button', 'Change');
    this.createAccountButton = this.playwright.getByRole('button', 'Create account');
    this.loginLink = this.playwright.getByRole('link', 'Log in');
  }

  async open() {
    await this.playwright.navigate('/register');
  }

  async openDetails() {
    await this.open();
    await this.continueFromStarterPlan();
  }

  async continueFromStarterPlan(): Promise<void> {
    await this.starterPlanButton.click();
    await this.continueButton.click();
  }

  async submit(): Promise<void> {
    await this.playwright.click(this.createAccountButton);
  }

  async openLogin(): Promise<void> {
    await this.playwright.click(this.loginLink);
  }

  async fillForm({
    institute,
    ownerName,
    email,
    mobile,
    password,
    confirmPassword,
  }: {
    institute: string;
    ownerName: string;
    email: string;
    mobile: string;
    password: string;
    confirmPassword: string;
  }) {
    await this.playwright.fill(this.instituteInput, institute);
    await this.playwright.fill(this.ownerNameInput, ownerName);
    await this.playwright.fill(this.emailInput, email);
    await this.playwright.fill(this.mobileInput, mobile);
    await this.playwright.fill(this.passwordInput, password);
    await this.playwright.fill(this.confirmPasswordInput, confirmPassword);
  }

  async hasHorizontalOverflow() {
    return this.playwright.evaluateOnPage(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
  }
}
