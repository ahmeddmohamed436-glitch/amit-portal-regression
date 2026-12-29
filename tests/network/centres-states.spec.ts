import { CENTRE_NAMES, LOAD_ERROR } from '../../data/centres';
import { expect, test } from '../../fixtures';
import { dropConnection, onGetCentres, replyEmptyList, replyServerError } from '../../fixtures/centresApi';
import { CentresPage } from '../../pages/CentresPage';

// Mocks show how the page reacts to a response. They do not show that the real server is correct.
test.describe('Service centres page states', { tag: '@network' }, () => {
  test('an empty list shows the empty message and no centres', async ({ page, centresPage }) => {
    await test.step('Answer with an empty list and open the page', async () => {
      await onGetCentres(page, replyEmptyList);
      await centresPage.goto();
    });
    await test.step('Check the empty state', async () => {
      await expect(centresPage.emptyMessage).toBeVisible();
      await expect(centresPage.items).toHaveCount(0);
      await expect(centresPage.loadingMessage).toBeHidden();
      await expect(centresPage.tryAgainButton).toBeHidden();
    });
  });

  for (const failure of [
    { name: 'a server error (status 500)', reply: replyServerError },
    { name: 'a lost connection', reply: dropConnection },
  ]) {
    test(`${failure.name} shows an alert, and Try again loads the list`, async ({ page, centresPage }) => {
      await test.step('Make the request fail and open the page', async () => {
        await onGetCentres(page, failure.reply);
        await centresPage.goto();
      });
      await test.step('Check the error state', async () => {
        await expect(centresPage.errorAlert).toHaveText(LOAD_ERROR);
        await expect(centresPage.tryAgainButton).toBeVisible();
        await expect(centresPage.items).toHaveCount(0);
        await expect(centresPage.loadingMessage).toBeHidden();
      });
      await test.step('Remove the mock, press Try again and check the recovery', async () => {
        await page.unroute(CentresPage.apiPattern);
        await centresPage.tryAgain();
        await expect(centresPage.names).toHaveText(CENTRE_NAMES);
        await expect(centresPage.tryAgainButton).toBeHidden();
      });
    });
  }

  test('a slow answer shows the loading message, then the list', async ({ page, centresPage }) => {
    // The request is held until the test has seen the loading message, so no fixed waiting time is needed
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    await test.step('Hold the request and open the page', async () => {
      await onGetCentres(page, async (route) => {
        await held;
        await route.continue();
      });
      await centresPage.goto();
    });
    await test.step('Check the loading state', async () => {
      await expect(centresPage.loadingMessage).toBeVisible();
      await expect(centresPage.items).toHaveCount(0);
    });
    await test.step('Let the request continue and check the list', async () => {
      release();
      await expect(centresPage.names).toHaveText(CENTRE_NAMES);
      await expect(centresPage.loadingMessage).toBeHidden();
    });
  });
});
