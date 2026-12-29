import { NAV_LINKS } from '../../components/MainNav';
import { expect, test } from '../../fixtures';

// Source: public/css/portal.css, "@media (min-width: 880px)", also stated in apps/gov-portal/README.md
const BREAKPOINT = 880;
const VIEWPORT_HEIGHT = 800;

test.describe('Main navigation layout', { tag: '@responsive' }, () => {
  test('desktop layout shows every link and no Menu button', async ({ homePage, mainNav, isMobile }) => {
    test.skip(isMobile, 'Desktop layout only. The phone layout is covered by the Menu button test.');
    await test.step('Open the home page', () => homePage.goto());
    await test.step('Check the full navigation', async () => {
      for (const name of NAV_LINKS) await expect(mainNav.link(name)).toBeVisible();
      await expect(mainNav.menuButton).toBeHidden();
    });
  });

  test('phone layout hides the links until the Menu button is pressed', async ({ homePage, mainNav, isMobile }) => {
    test.skip(!isMobile, 'Phone layout only. The desktop layout is covered by the full navigation test.');
    await test.step('Open the home page and check the closed menu', async () => {
      await homePage.goto();
      await expect(mainNav.menuButton).toBeVisible();
      await expect(mainNav.menuButton).toHaveAttribute('aria-expanded', 'false');
      for (const name of NAV_LINKS) await expect(mainNav.link(name)).toBeHidden();
    });
    await test.step('Open the menu and check the links', async () => {
      await mainNav.toggleMenu();
      await expect(mainNav.menuButton).toHaveAttribute('aria-expanded', 'true');
      for (const name of NAV_LINKS) await expect(mainNav.link(name)).toBeVisible();
    });
    await test.step('Close the menu and check that the links are hidden again', async () => {
      await mainNav.toggleMenu();
      await expect(mainNav.menuButton).toHaveAttribute('aria-expanded', 'false');
      for (const name of NAV_LINKS) await expect(mainNav.link(name)).toBeHidden();
    });
  });

  test.describe('at the layout breakpoint', () => {
    test.skip(
      ({ isMobile }) => isMobile,
      'The exact pixel pair runs on the three desktop engines. The phone projects keep their real device width.',
    );

    test(`${BREAKPOINT - 1} px wide shows the mobile layout`, async ({ page, homePage, mainNav }) => {
      await test.step('Open the home page one pixel below the breakpoint', async () => {
        await page.setViewportSize({ width: BREAKPOINT - 1, height: VIEWPORT_HEIGHT });
        await homePage.goto();
      });
      await test.step('Check the mobile layout', async () => {
        await expect(mainNav.menuButton).toBeVisible();
        for (const name of NAV_LINKS) await expect(mainNav.link(name)).toBeHidden();
      });
    });

    test(`${BREAKPOINT} px wide shows the desktop layout`, async ({ page, homePage, mainNav }) => {
      await test.step('Open the home page exactly at the breakpoint', async () => {
        await page.setViewportSize({ width: BREAKPOINT, height: VIEWPORT_HEIGHT });
        await homePage.goto();
      });
      await test.step('Check the desktop layout', async () => {
        await expect(mainNav.menuButton).toBeHidden();
        for (const name of NAV_LINKS) await expect(mainNav.link(name)).toBeVisible();
      });
    });
  });
});
