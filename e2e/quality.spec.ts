import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from './support/test.ts';

const VIEWS = {
  home: '/',
  podcast: '/podcast/7',
  episode: '/podcast/7/episode/1000',
};
const WIDTHS = [320, 768, 1440];

for (const [view, path] of Object.entries(VIEWS)) {
  test.describe(`${view} view`, () => {
    test('loads with a clean console', async ({ page, consoleProblems }) => {
      await page.goto(path, { waitUntil: 'networkidle' });

      expect(consoleProblems).toEqual([]);
    });

    test('has no accessibility violations', async ({ page }) => {
      await page.goto(path, { waitUntil: 'networkidle' });

      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) })),
      ).toEqual([]);
    });

    test('fits every screen width', async ({ page }) => {
      await page.goto(path, { waitUntil: 'networkidle' });

      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 });
        const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(contentWidth).toBeLessThanOrEqual(width);
      }
    });
  });
}

test('answers unknown addresses with a 404 and the application layout', async ({ page }) => {
  const response = await page.goto('/unknown');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();

  await page.getByRole('link', { name: 'Podcaster' }).click();
  await expect(page).toHaveURL('/');
});
