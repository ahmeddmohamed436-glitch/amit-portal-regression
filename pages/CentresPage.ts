import type { Locator, Page } from '@playwright/test';

export class CentresPage {
  static readonly path = '/centres';
  // Glob for page.route, so it works in every environment
  static readonly apiPattern = '**/api/centres';
  readonly list: Locator;
  readonly items: Locator;
  readonly names: Locator;
  readonly loadingMessage: Locator;
  readonly emptyMessage: Locator;
  readonly errorAlert: Locator;
  readonly tryAgainButton: Locator;

  constructor(readonly page: Page) {
    this.list = page.getByRole('list', { name: 'Service centres' });
    this.items = this.list.getByRole('listitem');
    this.names = this.items.getByRole('heading', { level: 2 });
    this.loadingMessage = page.getByText('Loading service centres…');
    this.emptyMessage = page.getByText('No service centres are listed at the moment.');
    this.errorAlert = page.getByRole('alert');
    this.tryAgainButton = page.getByRole('button', { name: 'Try again' });
  }

  async goto(): Promise<void> {
    await this.page.goto(CentresPage.path);
  }

  async tryAgain(): Promise<void> {
    await this.tryAgainButton.click();
  }
}
