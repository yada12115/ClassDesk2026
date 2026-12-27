import { Locator, Page } from '@playwright/test';
import { PlaywrightUtil } from '../../utils/playwright.util';

export class ForgotPasswordPage {
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly sendResetLinkButton: Locator;
  readonly backToLoginLink: Locator;
  private readonly playwright: PlaywrightUtil;

  constructor(page: Page) {
    this.playwright = new PlaywrightUtil(page);
    this.heading = this.playwright.getByRole('heading', 'Forgot your password?');
    this.emailInput = this.playwright.locator('#e');
    this.sendResetLinkButton = this.playwright.getByRole('button', 'Send reset link');
    this.backToLoginLink = this.playwright.getByRole('link', 'Back to login');
  }

  async open(): Promise<void> {
    await this.playwright.navigate('/forgot-password');
  }
}
