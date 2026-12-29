import { test as base } from '@playwright/test';
import { MainNav } from '../components/MainNav';
import { BookingPage } from '../pages/BookingPage';
import { CentresPage } from '../pages/CentresPage';
import { ConfirmationPage } from '../pages/ConfirmationPage';
import { HomePage } from '../pages/HomePage';
import { ServiceDetailPage } from '../pages/ServiceDetailPage';
import { ServicesPage } from '../pages/ServicesPage';

export type PortalPages = {
  mainNav: MainNav;
  homePage: HomePage;
  servicesPage: ServicesPage;
  serviceDetailPage: ServiceDetailPage;
  bookingPage: BookingPage;
  confirmationPage: ConfirmationPage;
  centresPage: CentresPage;
};

export const test = base.extend<PortalPages>({
  mainNav: async ({ page }, use) => use(new MainNav(page)),
  homePage: async ({ page }, use) => use(new HomePage(page)),
  servicesPage: async ({ page }, use) => use(new ServicesPage(page)),
  serviceDetailPage: async ({ page }, use) => use(new ServiceDetailPage(page)),
  bookingPage: async ({ page }, use) => use(new BookingPage(page)),
  confirmationPage: async ({ page }, use) => use(new ConfirmationPage(page)),
  centresPage: async ({ page }, use) => use(new CentresPage(page)),
});

export { expect } from '@playwright/test';
