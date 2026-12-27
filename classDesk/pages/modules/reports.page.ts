import { Locator, Page } from '@playwright/test';
import { PlaywrightUtil } from '../../utils/playwright.util';

export class ReportsPage {
  readonly heading: Locator;
  readonly filters: Locator;
  readonly yearFilter: Locator;
  readonly monthFilter: Locator;
  readonly sortFilter: Locator;
  private readonly playwright: PlaywrightUtil;

  constructor(page: Page) {
    this.playwright = new PlaywrightUtil(page);
    this.heading = this.playwright.getByRole('heading', 'Attendance report');
    this.filters = this.playwright.locator('main select');
    this.yearFilter = this.filters.nth(1);
    this.monthFilter = this.filters.nth(2);
    this.sortFilter = this.filters.nth(3);
  }

  async open(): Promise<void> {
    await this.playwright.navigate('/reports');
  }
}
