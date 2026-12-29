import { validBooking } from '../../data/booking';
import { CENTRE_NAMES } from '../../data/centres';
import { expect, test } from '../../fixtures';

test.describe('Key pages of the portal', { tag: '@smoke' }, () => {
  test('home page shows its heading and the three popular services', async ({ homePage }) => {
    await test.step('Open the home page', () => homePage.goto());
    await test.step('Check the heading and the popular services', async () => {
      await expect(homePage.heading).toHaveText('Government services, in one place');
      await expect(homePage.popularServices).toHaveText([
        'Renew a passport',
        'Replace a national ID card',
        'Request a birth certificate copy',
      ]);
    });
  });

  test('a service page shows its fee and opens the form with that service selected', async ({
    homePage,
    serviceDetailPage,
    bookingPage,
  }) => {
    await test.step('Open the passport service from the home page', async () => {
      await homePage.goto();
      await homePage.serviceLink('Renew a passport').click();
    });
    await test.step('Check the service facts', async () => {
      await expect(serviceDetailPage.heading).toHaveText('Renew a passport');
      await expect(serviceDetailPage.fact('Fee')).toHaveText('450 EGP');
      await expect(serviceDetailPage.fact('Typical processing time')).toHaveText('10 working days');
    });
    await test.step('Start a booking and check the selected service', async () => {
      await serviceDetailPage.startBooking.click();
      await expect(bookingPage.heading).toHaveText('Book an appointment');
      await expect(bookingPage.service).toHaveValue('passport-renewal');
    });
  });

  test('sending a complete booking form shows a reference number', async ({ bookingPage, confirmationPage }) => {
    await test.step('Fill in and send the form', async () => {
      await bookingPage.goto();
      await bookingPage.fill(validBooking);
      await bookingPage.submit();
    });
    await test.step('Check the confirmation', async () => {
      await expect(confirmationPage.status).toContainText('Appointment request received');
      await expect(confirmationPage.reference).toHaveText(/^AP-[0-9A-F]{6}$/);
      await expect(confirmationPage.bookedService(validBooking.service)).toBeVisible();
    });
  });

  test('sending an empty booking form lists every missing answer', async ({ bookingPage }) => {
    await test.step('Send the form without any answer', async () => {
      await bookingPage.goto();
      await bookingPage.submit();
    });
    await test.step('Check the error summary', async () => {
      await expect(bookingPage.errorSummary).toBeFocused();
      await expect(bookingPage.errorSummary.getByRole('listitem')).toHaveText([
        'Choose a service',
        'Enter your full name',
        'Enter your national ID number',
        'Enter your email address',
        'Choose a preferred time',
        'Confirm that the information is correct',
      ]);
    });
  });

  test('service centres page lists the five centres from the API', async ({ centresPage }) => {
    await test.step('Open the service centres page', () => centresPage.goto());
    await test.step('Check the names and one full entry', async () => {
      await expect(centresPage.names).toHaveText(CENTRE_NAMES);
      await expect(centresPage.items.first()).toContainText('Average wait: 25 minutes');
      await expect(centresPage.loadingMessage).toBeHidden();
    });
  });
});
