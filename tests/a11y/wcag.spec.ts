import { validBooking } from '../../data/booking';
import { CENTRE_NAMES, LOAD_ERROR } from '../../data/centres';
import { FINDINGS, type Finding } from '../../data/findings';
import { expect, test, type PortalPages } from '../../fixtures';
import { scanPage } from '../../fixtures/axe';
import { onGetCentres, replyServerError } from '../../fixtures/centresApi';

type Target = {
  name: string;
  open: (pages: PortalPages) => Promise<void>;
  finding?: Finding;
};

const targets: Target[] = [
  {
    name: 'home page',
    finding: FINDINGS.arrowLinks,
    open: async ({ homePage }) => {
      await homePage.goto();
      await expect(homePage.heading).toHaveText('Government services, in one place');
    },
  },
  {
    name: 'services page',
    finding: FINDINGS.greyText,
    open: async ({ servicesPage }) => {
      await servicesPage.goto();
      await expect(servicesPage.heading).toHaveText('Services');
    },
  },
  {
    name: 'service detail page',
    open: async ({ serviceDetailPage }) => {
      await serviceDetailPage.goto('passport-renewal');
      await expect(serviceDetailPage.heading).toHaveText('Renew a passport');
    },
  },
  {
    name: 'booking form',
    finding: FINDINGS.confirmCheckbox,
    open: async ({ bookingPage }) => {
      await bookingPage.goto();
      await expect(bookingPage.heading).toHaveText('Book an appointment');
    },
  },
  {
    name: 'booking form with errors',
    finding: FINDINGS.confirmCheckbox,
    open: async ({ bookingPage }) => {
      await bookingPage.goto();
      await bookingPage.submit();
      await expect(bookingPage.errorSummary).toContainText('There is a problem');
    },
  },
  {
    name: 'booking confirmation page',
    open: async ({ bookingPage, confirmationPage }) => {
      await bookingPage.goto();
      await bookingPage.fill(validBooking);
      await bookingPage.submit();
      await expect(confirmationPage.status).toContainText('Appointment request received');
    },
  },
  {
    name: 'service centres page',
    open: async ({ centresPage }) => {
      await centresPage.goto();
      await expect(centresPage.names).toHaveText(CENTRE_NAMES);
    },
  },
  {
    name: 'service centres page in its error state',
    open: async ({ centresPage }) => {
      await onGetCentres(centresPage.page, replyServerError);
      await centresPage.goto();
      await expect(centresPage.errorAlert).toHaveText(LOAD_ERROR);
    },
  },
];

const recorded = (finding: Finding) => ({ type: 'finding', description: `${finding.id}: ${finding.summary}` });

test.describe('WCAG A and AA automated scan', { tag: '@a11y' }, () => {
  for (const { name, open, finding } of targets) {
    test(
      `${name} has no automatic violations`,
      { annotation: finding ? [recorded(finding)] : [] },
      async ({
        page, mainNav, homePage, servicesPage, serviceDetailPage, bookingPage, confirmationPage, centresPage,
      }, testInfo) => {
        test.fail(!!finding, `Known defect ${finding?.id}, see a11y-findings-report.md`);
        await test.step(`Open the ${name}`, () =>
          open({ mainNav, homePage, servicesPage, serviceDetailPage, bookingPage, confirmationPage, centresPage }));
        await test.step('Scan it with axe', async () => {
          const violations = await scanPage(page, testInfo);
          expect(violations.map((v) => v.line), `axe violations on the ${name}`).toEqual([]);
        });
      },
    );
  }

  // test.fail accepts any failure, so these tests check that the recorded defect is the only one on the page
  for (const { name, open, finding } of targets.filter((t) => t.finding)) {
    test(
      `${name} has no violation other than ${finding!.id}`,
      { annotation: [recorded(finding!)] },
      async ({
        page, mainNav, homePage, servicesPage, serviceDetailPage, bookingPage, confirmationPage, centresPage,
      }, testInfo) => {
        await test.step(`Open the ${name}`, () =>
          open({ mainNav, homePage, servicesPage, serviceDetailPage, bookingPage, confirmationPage, centresPage }));
        await test.step('Scan it with axe', async () => {
          const violations = await scanPage(page, testInfo);
          expect(violations.map((v) => v.rule), `axe rules violated on the ${name}`).toEqual([finding!.rule]);
        });
      },
    );
  }
});

test.describe('Visible keyboard focus', { tag: '@a11y' }, () => {
  test('a service link on the home page shows a focus outline', async ({ homePage }) => {
    const link = homePage.serviceLink('Renew a passport');
    await test.step('Open the home page and focus the link', async () => {
      await homePage.goto();
      await link.focus();
    });
    await test.step('Check the outline', async () => {
      await expect(link).toHaveCSS('outline-style', 'solid');
    });
  });

  test(
    'the Start your booking link shows a focus outline',
    { annotation: [recorded(FINDINGS.focusOutline)] },
    async ({ serviceDetailPage }) => {
      test.fail(true, `Known defect ${FINDINGS.focusOutline.id}, see a11y-findings-report.md`);
      await test.step('Open the service page and focus the link', async () => {
        await serviceDetailPage.goto('passport-renewal');
        await serviceDetailPage.startBooking.focus();
      });
      await test.step('Check the outline', async () => {
        // The style is there or not as soon as the link has focus, so a short timeout is enough
        await expect(serviceDetailPage.startBooking).toHaveCSS('outline-style', 'solid', { timeout: 1000 });
      });
    },
  );
});
