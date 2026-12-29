import { onGetCentres, replyServerError } from '../../fixtures/centresApi';
import { expect, test } from '../../fixtures';
import { CENTRE_NAMES, LOAD_ERROR } from '../../data/centres';

// The top bar prints today's date on every page, so every full-page snapshot masks it
test.describe('Appearance of the portal', { tag: '@visual' }, () => {
  test('home page looks like its approved baseline', async ({ page, homePage }) => {
    await homePage.goto();
    await expect(homePage.heading).toBeVisible();
    await expect(page).toHaveScreenshot('home-full-page.png', { fullPage: true, mask: [homePage.todayDate] });
  });

  test('service centres page looks like its approved baseline', async ({ page, homePage, centresPage }) => {
    await centresPage.goto();
    await expect(centresPage.names).toHaveText(CENTRE_NAMES);
    await expect(page).toHaveScreenshot('centres-full-page.png', { fullPage: true, mask: [homePage.todayDate] });
  });

  test('site header looks like its approved baseline', async ({ homePage }) => {
    await homePage.goto();
    await expect(homePage.header).toHaveScreenshot('site-header.png');
  });

  test('service centres error message looks like its approved baseline', async ({ page, homePage, centresPage }) => {
    await onGetCentres(page, replyServerError);
    await centresPage.goto();
    await expect(centresPage.errorAlert).toHaveText(LOAD_ERROR);
    await expect(page).toHaveScreenshot('centres-error-full-page.png', { fullPage: true, mask: [homePage.todayDate] });
  });
});
