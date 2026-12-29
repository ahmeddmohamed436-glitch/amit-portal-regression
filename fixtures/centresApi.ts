import type { Page, Route } from '@playwright/test';
import { CentresPage } from '../pages/CentresPage';

// Runs the handler for GET /api/centres only. Any other method goes on to the real server.
// Call it before the page navigation, because the page sends the request while it loads.
export async function onGetCentres(page: Page, handler: (route: Route) => Promise<void>): Promise<void> {
  await page.route(CentresPage.apiPattern, async (route) => {
    if (route.request().method() !== 'GET') return route.fallback();
    return handler(route);
  });
}

export const replyEmptyList = (route: Route) => route.fulfill({ status: 200, json: [] });
export const replyServerError = (route: Route) =>
  route.fulfill({ status: 500, json: { error: 'Internal Server Error' } });
export const dropConnection = (route: Route) => route.abort('failed');
