import type { Locator, Page } from '@playwright/test';

export class HomePage {
  static readonly path = '/';
  readonly heading: Locator;
  readonly popularServices: Locator;
  readonly todayDate: Locator;
  readonly header: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
    this.popularServices = page.getByRole('region', { name: 'Popular services' }).getByRole('heading', { level: 3 });
    this.todayDate = page.getByTestId('today-date');
    this.header = page.getByRole('banner');
  }

  async goto(): Promise<void> {
    await this.page.goto(HomePage.path);
  }

  serviceLink(name: string): Locator {
    return this.page.getByRole('main').getByRole('link', { name, exact: true });
  }
}
