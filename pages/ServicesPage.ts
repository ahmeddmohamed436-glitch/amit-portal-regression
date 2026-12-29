import type { Locator, Page } from '@playwright/test';

export class ServicesPage {
  static readonly path = '/services';
  readonly heading: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
  }

  async goto(): Promise<void> {
    await this.page.goto(ServicesPage.path);
  }
}
