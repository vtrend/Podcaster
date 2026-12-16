import { test as base } from '@playwright/test';
import { appleResponse, isAppleUrl } from './appleFixtures.ts';

/** Adds the requests that the browser, not the server, makes to Apple. */
export const test = base.extend<{ appleRequests: string[] }>({
  appleRequests: [
    async ({ page }, use) => {
      const requests: string[] = [];
      await page.route(
        (url) => isAppleUrl(url.href),
        (route) => {
          const url = route.request().url();
          requests.push(url);
          return route.fulfill({
            json: appleResponse(url),
            headers: { 'access-control-allow-origin': '*' },
          });
        },
      );
      await use(requests);
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
