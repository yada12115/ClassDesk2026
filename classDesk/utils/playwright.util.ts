import { Locator, Page } from '@playwright/test';

type Role = Parameters<Page['getByRole']>[0];

export class PlaywrightUtil {
  constructor(private readonly page: Page) {}

  locator(selector: string): Locator {
    return this.page.locator(selector);
  }

  getByRole(role: Role, name: string): Locator {
    return this.page.getByRole(role, { name });
  }

  getByText(text: string): Locator {
    return this.page.getByText(text);
  }

  async navigate(path: string): Promise<void> {
    await this.page.goto(path);
  }

  async click(locator: Locator): Promise<void> {
    await locator.click();
  }

  async fill(locator: Locator, value: string): Promise<void> {
    await locator.fill(value);
  }

  async press(locator: Locator, key: string): Promise<void> {
    await locator.press(key);
  }

  async evaluateOnPage<Result>(callback: () => Result): Promise<Result> {
    return this.page.evaluate(callback);
  }
}
