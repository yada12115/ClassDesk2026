import { Locator, Page } from '@playwright/test';
import { PlaywrightUtil } from '../../utils/playwright.util';

export class BranchesPage {
  readonly heading: Locator;
  readonly exportButton: Locator;
  readonly importButton: Locator;
  readonly addBranchButton: Locator;
  readonly branchNameInput: Locator;
  readonly addressInput: Locator;
  readonly closeButton: Locator;
  private readonly playwright: PlaywrightUtil;

  constructor(private readonly page: Page) {
    this.playwright = new PlaywrightUtil(page);
    this.heading = this.playwright.getByRole('heading', 'Branches');
    this.exportButton = this.playwright.getByRole('button', 'Export');
    this.importButton = this.playwright.getByRole('button', 'Import');
    this.addBranchButton = this.playwright.getByRole('button', 'Add branch');
    this.branchNameInput = this.playwright.getByRole('textbox', 'Branch name');
    this.addressInput = this.playwright.getByRole('textbox', 'Address');
    this.closeButton = this.playwright.getByRole('button', 'Close');
  }

  async open(): Promise<void> {
    await this.playwright.navigate('/branches');
  }

  async openAddBranchForm(): Promise<void> {
    await this.playwright.click(this.addBranchButton);
  }

  async closeAddBranchForm(): Promise<void> {
    await this.playwright.click(this.closeButton);
  }

  async createBranch(name: string, address: string): Promise<void> {
    await this.openAddBranchForm();
    await this.playwright.fill(this.branchNameInput, name);
    await this.playwright.fill(this.addressInput, address);
    await this.playwright.click(this.addBranchButton);
    await this.closeAddBranchForm();
  }

  branchDetail(value: string): Locator {
    return this.page.getByText(value, { exact: true }).last();
  }
}
