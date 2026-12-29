import type { Locator, Page } from '@playwright/test';

export class ServiceDetailPage {
  readonly heading: Locator;
  readonly startBooking: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
    this.startBooking = page.getByRole('link', { name: 'Start your booking' });
  }

  async goto(slug: string): Promise<void> {
    await this.page.goto(`/services/${slug}`);
  }

  // The value next to a term such as "Fee"
  fact(term: string): Locator {
    return this.page
      .getByRole('main')
      .locator('dl > div')
      .filter({ has: this.page.getByRole('term').filter({ hasText: term }) })
      .getByRole('definition');
  }
}
