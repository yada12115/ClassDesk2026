import { Locator, Page } from '@playwright/test';
import { PlaywrightUtil } from '../../utils/playwright.util';

export class FeesPage {
  readonly heading: Locator;
  readonly studentSearchInput: Locator;
  readonly collectButtons: Locator;
  readonly amountInput: Locator;
  readonly recordPaymentButton: Locator;
  private readonly playwright: PlaywrightUtil;

  constructor(page: Page) {
    this.playwright = new PlaywrightUtil(page);
    this.heading = this.playwright.getByRole('heading', 'Fees');
    this.studentSearchInput = this.playwright.getByRole('textbox', 'Search student');
    this.collectButtons = this.playwright.getByRole('button', 'Collect');
    this.amountInput = this.playwright.getByRole('spinbutton', 'Amount ₹');
    this.recordPaymentButton = this.playwright.getByRole('button', 'Record payment');
  }

  async open(): Promise<void> {
    await this.playwright.navigate('/fees');
  }

  async openCollectionForm(): Promise<void> {
    await this.playwright.click(this.collectButtons.first());
  }
}
