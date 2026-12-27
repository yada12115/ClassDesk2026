import { Locator, Page } from '@playwright/test';
import { PlaywrightUtil } from '../../utils/playwright.util';

export type DashboardBranchSummary = {
  name: string;
  studentCount: number;
  collectedFees: number;
  pendingFees: number;
};

export class DashboardPage {
  readonly heading: Locator;
  readonly logoutButton: Locator;
  readonly branchFilter: Locator;
  readonly studentCountMetric: Locator;
  readonly collectedFeesMetric: Locator;
  readonly pendingFeesMetric: Locator;
  readonly branchCards: Locator;
  readonly branchDataState: Locator;
  private readonly playwright: PlaywrightUtil;

  constructor(page: Page) {
    this.playwright = new PlaywrightUtil(page);
    this.heading = this.playwright.getByRole('heading', 'Dashboard');
    this.logoutButton = this.playwright.getByRole('button', 'Log out');
    this.branchFilter = page.getByRole('combobox').first();
    const main = page.locator('main');
    this.studentCountMetric = main.getByText('Students', { exact: true }).locator('..');
    this.collectedFeesMetric = main.getByText('Fees collected', { exact: true }).locator('..');
    this.pendingFeesMetric = main.getByText('Pending (this year)', { exact: true }).locator('..');
    this.branchCards = page
      .getByText(/^\d+\s+students?\s+·\s+\d+\s+present today$/)
      .locator('xpath=../..');
    this.branchDataState = this.branchCards.first().or(
      main.getByText('No branches yet. Add one from the Branches page.', { exact: true }),
    );
  }

  async open(): Promise<void> {
    await this.playwright.navigate('/dashboard');
  }

  async logOut(): Promise<void> {
    await this.playwright.click(this.logoutButton);
  }

  async selectBranch(branchName: string): Promise<void> {
    await this.branchFilter.selectOption({ label: branchName });
  }

  async readStudentCount(): Promise<number> {
    return this.readMetricNumber(this.studentCountMetric);
  }

  async readCollectedFees(): Promise<number> {
    return this.readMetricNumber(this.collectedFeesMetric);
  }

  async readPendingFees(): Promise<number> {
    return this.readMetricNumber(this.pendingFeesMetric);
  }

  async readBranchSummaries(): Promise<DashboardBranchSummary[]> {
    const summaries: DashboardBranchSummary[] = [];

    for (let index = 0; index < (await this.branchCards.count()); index += 1) {
      const card = this.branchCards.nth(index);
      const lines = (await card.innerText()).split('\n').map(line => line.trim()).filter(Boolean);
      const countLine = lines.find(line => /^\d+\s+students?\s+·\s+\d+\s+present today$/.test(line));
      const studentCount = countLine?.match(/^(\d+)/)?.[1];

      if (!lines[0] || !studentCount) {
        throw new Error(`Could not read the student count from dashboard branch card ${index + 1}.`);
      }

      summaries.push({
        name: lines[0],
        studentCount: Number(studentCount),
        collectedFees: await this.readBranchFee(card, 'Collected'),
        pendingFees: await this.readBranchFee(card, 'Pending'),
      });
    }

    return summaries;
  }

  private async readMetricNumber(metric: Locator): Promise<number> {
    return this.parseDisplayedNumber((await metric.innerText()).split('\n').at(-1) ?? '');
  }

  private async readBranchFee(card: Locator, label: string): Promise<number> {
    const value = await card.getByText(label, { exact: true }).locator('..').innerText();
    return this.parseDisplayedNumber(value.split('\n').at(-1) ?? '');
  }

  private parseDisplayedNumber(value: string): number {
    const number = Number(value.replace(/[^\d.-]/g, ''));
    if (!Number.isFinite(number)) {
      throw new Error(`Could not parse dashboard number "${value}".`);
    }
    return number;
  }
}
