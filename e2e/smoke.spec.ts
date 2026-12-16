import { expect, test } from '@playwright/test';

test('serves the home page from the server', async ({ request }) => {
  const response = await request.get('/');

  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('Music podcasts</h1>');
});

test('loads the home page with a clean console', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) problems.push(message.text());
  });

  await page.goto('/', { waitUntil: 'networkidle' });

  await expect(page.getByRole('heading', { name: 'Music podcasts' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('answers unknown addresses with a 404 and the application layout', async ({ page }) => {
  const response = await page.goto('/unknown');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();

  await page.getByRole('link', { name: 'Podcaster' }).click();
  await expect(page).toHaveURL('/');
});
