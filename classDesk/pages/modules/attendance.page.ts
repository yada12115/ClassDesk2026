import { Locator, Page } from '@playwright/test';
import { PlaywrightUtil } from '../../utils/playwright.util';

export class AttendancePage {
  readonly heading: Locator;
  readonly dateInput: Locator;
  readonly allPresentButton: Locator;
  readonly allAbsentButton: Locator;
  readonly saveAttendanceButton: Locator;
  private readonly playwright: PlaywrightUtil;

  constructor(page: Page) {
    this.playwright = new PlaywrightUtil(page);
    this.heading = this.playwright.getByRole('heading', 'Attendance');
    this.dateInput = this.playwright.locator('input[type="date"]');
    this.allPresentButton = this.playwright.getByRole('button', 'All present');
    this.allAbsentButton = this.playwright.getByRole('button', 'All absent');
    this.saveAttendanceButton = this.playwright.getByRole('button', 'Save attendance');
  }

  async open(): Promise<void> {
    await this.playwright.navigate('/attendance');
  }
}
