import { Locator, Page } from '@playwright/test';
import { PlaywrightUtil } from '../../utils/playwright.util';

export class PromotionPage {
  readonly heading: Locator;
  readonly promoteToInputs: Locator;
  readonly feeInputs: Locator;
  readonly dispositionSelect: Locator;
  readonly applyPromotionButton: Locator;
  private readonly playwright: PlaywrightUtil;

  constructor(page: Page) {
    this.playwright = new PlaywrightUtil(page);
    this.heading = this.playwright.getByRole('heading', 'Promote students to the next year');
    this.promoteToInputs = this.playwright.locator('main input[type="text"]');
    this.feeInputs = this.playwright.locator('main input[type="number"]');
    this.dispositionSelect = this.playwright.locator('main select').last();
    this.applyPromotionButton = page.getByRole('button', { name: /Start .* and apply/ });
  }

  async open(): Promise<void> {
    await this.playwright.navigate('/promotion');
  }
}
