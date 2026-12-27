import { Locator, Page } from '@playwright/test';
import { PlaywrightUtil } from '../../utils/playwright.util';

export class FeedbackPage {
  readonly heading: Locator;
  readonly listSearchInput: Locator;
  readonly addFeedbackButton: Locator;
  readonly studentSearchInput: Locator;
  readonly studentSelect: Locator;
  readonly categorySelect: Locator;
  readonly messageInput: Locator;
  readonly firstStarButton: Locator;
  readonly saveFeedbackButton: Locator;
  private readonly playwright: PlaywrightUtil;

  constructor(page: Page) {
    this.playwright = new PlaywrightUtil(page);
    this.heading = this.playwright.getByRole('heading', 'Student feedback');
    this.listSearchInput = this.playwright.getByRole('textbox', 'Search student or message');
    this.addFeedbackButton = this.playwright.getByRole('button', 'Add feedback');
    this.studentSearchInput = this.playwright.getByRole('textbox', 'Search student');
    this.studentSelect = this.playwright.locator('main select').nth(1);
    this.categorySelect = this.playwright.locator('main select').last();
    this.messageInput = this.playwright.getByRole(
      'textbox',
      'Write the feedback for the student / parent',
    );
    this.firstStarButton = this.playwright.getByRole('button', '1 stars');
    this.saveFeedbackButton = this.playwright.getByRole('button', 'Save feedback');
  }

  async open(): Promise<void> {
    await this.playwright.navigate('/feedback');
  }

  async openAddFeedbackForm(): Promise<void> {
    await this.playwright.click(this.addFeedbackButton);
  }

  ratingButton(stars: number): Locator {
    return this.playwright.getByRole('button', `${stars} stars`);
  }
}
