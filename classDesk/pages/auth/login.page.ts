import { Locator, Page } from '@playwright/test';
import { PlaywrightUtil } from '../../utils/playwright.util';

export class LoginPage {
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly registerLink: Locator;
  readonly invalidCredentialsMessage: Locator;
  readonly injectedImage: Locator;
  private readonly playwright: PlaywrightUtil;

  constructor(page: Page) {
    this.playwright = new PlaywrightUtil(page);
    this.heading = this.playwright.getByRole('heading', 'Institute admin login');
    this.emailInput = this.playwright.locator('#e');
    this.passwordInput = this.playwright.locator('#p');
    this.loginButton = this.playwright.getByRole('button', 'Log in');
    this.forgotPasswordLink = this.playwright.getByRole('link', 'Forgot password?');
    this.registerLink = this.playwright.getByRole('link', 'Register your institute');
    this.invalidCredentialsMessage = this.playwright.getByText('Email or password is incorrect.');
    this.injectedImage = this.playwright.locator('img[src="x"]');
  }

  async open() {
    await this.playwright.navigate('/login');
  }

  async logIn(email: string, password: string) {
    await this.playwright.fill(this.emailInput, email);
    await this.playwright.fill(this.passwordInput, password);
    await this.playwright.click(this.loginButton);
  }

  async submit(): Promise<void> {
    await this.playwright.click(this.loginButton);
  }

  async openForgotPassword(): Promise<void> {
    await this.playwright.click(this.forgotPasswordLink);
  }

  async openRegistration(): Promise<void> {
    await this.playwright.click(this.registerLink);
  }

  async submitWithEnter(email: string, password: string) {
    await this.playwright.fill(this.emailInput, email);
    await this.playwright.fill(this.passwordInput, password);
    await this.playwright.press(this.passwordInput, 'Enter');
  }
}
