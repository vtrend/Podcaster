import { test as base } from '@playwright/test';
import { appleResponse, isAppleUrl } from './appleFixtures.ts';

interface Fixtures {
  /** Requests to Apple made by the browser, not by the server. */
  appleRequests: string[];
  /** Errors and warnings of the browser console. */
  consoleProblems: string[];
}

export const test = base.extend<Fixtures>({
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

  consoleProblems: async ({ page }, use) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      if (['error', 'warning'].includes(message.type())) problems.push(message.text());
    });
    await use(problems);
  },
});

export { expect } from '@playwright/test';
