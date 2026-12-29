import type { Locator, Page } from '@playwright/test';

export class ConfirmationPage {
  readonly status: Locator;
  readonly reference: Locator;

  constructor(readonly page: Page) {
    this.status = page.getByRole('status');
    this.reference = page.getByTestId('booking-reference');
  }

  bookedService(name: string): Locator {
    return this.page.getByText(`Service: ${name}`, { exact: true });
  }
}
