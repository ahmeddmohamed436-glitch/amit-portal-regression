import type { Locator, Page } from '@playwright/test';

export const NAV_LINKS = ['Home', 'Services', 'Service centres', 'Book an appointment'] as const;
export type NavLinkName = (typeof NAV_LINKS)[number];

// The main navigation. Every locator starts from root.
export class MainNav {
  readonly root: Locator;
  readonly menuButton: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('navigation', { name: 'Main' });
    // includeHidden keeps the element findable, so a "hidden" check is about a real element
    this.menuButton = this.root.getByRole('button', { name: 'Menu', includeHidden: true });
  }

  link(name: NavLinkName): Locator {
    return this.root.getByRole('link', { name, exact: true, includeHidden: true });
  }

  async toggleMenu(): Promise<void> {
    await this.menuButton.click();
  }
}
