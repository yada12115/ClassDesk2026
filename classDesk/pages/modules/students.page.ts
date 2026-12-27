import { Locator, Page } from '@playwright/test';
import { PlaywrightUtil } from '../../utils/playwright.util';

export type StudentFormData = {
  fullName: string;
  standard: string;
  mobile: string;
  fee: string;
  branchName: string;
};

export class StudentsPage {
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly exportButton: Locator;
  readonly importButton: Locator;
  readonly addStudentButton: Locator;
  readonly fullNameInput: Locator;
  readonly standardInput: Locator;
  readonly mobileInput: Locator;
  readonly feeInput: Locator;
  readonly branchSelect: Locator;
  readonly saveStudentButton: Locator;
  readonly closeButton: Locator;
  private readonly playwright: PlaywrightUtil;

  constructor(private readonly page: Page) {
    this.playwright = new PlaywrightUtil(page);
    this.heading = this.playwright.getByRole('heading', 'Students');
    this.searchInput = this.playwright.getByRole('textbox', 'Search');
    this.exportButton = this.playwright.getByRole('button', 'Export');
    this.importButton = this.playwright.getByRole('button', 'Import');
    this.addStudentButton = this.playwright.getByRole('button', 'Add student');
    this.fullNameInput = this.playwright.getByRole('textbox', 'Full name');
    this.standardInput = this.playwright.getByRole('textbox', 'Standard');
    this.mobileInput = this.playwright.getByRole('textbox', 'Mobile (10 digits)');
    this.feeInput = this.playwright.getByRole('spinbutton', 'Fee this year (₹)');
    this.branchSelect = this.playwright.locator('main select').last();
    this.saveStudentButton = this.playwright.getByRole('button', 'Save student');
    this.closeButton = this.playwright.getByRole('button', 'Close');
  }

  async open(): Promise<void> {
    await this.playwright.navigate('/students');
  }

  async openAddStudentForm(): Promise<void> {
    await this.playwright.click(this.addStudentButton);
  }

  async closeAddStudentForm(): Promise<void> {
    await this.playwright.click(this.closeButton);
  }

  async createStudent(student: StudentFormData): Promise<void> {
    await this.openAddStudentForm();
    await this.playwright.fill(this.fullNameInput, student.fullName);
    await this.playwright.fill(this.standardInput, student.standard);
    await this.playwright.fill(this.mobileInput, student.mobile);
    await this.playwright.fill(this.feeInput, student.fee);
    await this.branchSelect.selectOption({ label: student.branchName });
    await this.playwright.click(this.saveStudentButton);
    await this.closeAddStudentForm();
  }

  async searchStudent(query: string): Promise<void> {
    await this.playwright.fill(this.searchInput, query);
  }

  studentRecord(fullName: string): Locator {
    return this.page
      .locator('.tile')
      .filter({ has: this.page.getByText(fullName, { exact: true }) })
      .last();
  }
}
