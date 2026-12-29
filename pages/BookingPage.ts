import type { Locator, Page } from '@playwright/test';
import type { BookingData } from '../data/booking';

export class BookingPage {
  static readonly path = '/book';
  readonly heading: Locator;
  readonly service: Locator;
  readonly fullName: Locator;
  readonly nationalId: Locator;
  readonly email: Locator;
  readonly confirmCheckbox: Locator;
  readonly submitButton: Locator;
  readonly errorSummary: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
    this.service = page.getByLabel('Service', { exact: true });
    this.fullName = page.getByLabel('Full name');
    this.nationalId = page.getByLabel('National ID number');
    this.email = page.getByLabel('Email address');
    // By role only: the checkbox has no accessible name (finding A11Y-001), so getByLabel cannot find it
    this.confirmCheckbox = page.getByRole('checkbox');
    this.submitButton = page.getByRole('button', { name: 'Send request' });
    this.errorSummary = page.getByRole('alert');
  }

  async goto(): Promise<void> {
    await this.page.goto(BookingPage.path);
  }

  async fill(data: BookingData): Promise<void> {
    await this.service.selectOption({ label: data.service });
    await this.fullName.fill(data.fullName);
    await this.nationalId.fill(data.nationalId);
    await this.email.fill(data.email);
    await this.page.getByRole('radio', { name: data.preferredTime }).check();
    await this.confirmCheckbox.check();
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }
}
