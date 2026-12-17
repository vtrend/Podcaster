import { expect, test } from './support/test.ts';

test('the server sends the episode rendered and without scripts', async ({ request }) => {
  const html = await (await request.get('/podcast/7/episode/1000')).text();

  expect(html).toContain('<title>Episode 1 | Podcaster</title>');
  expect(html).toContain('<strong>episode 1</strong>');
  expect(html).not.toContain('<img src="x"');
});

test('interprets the HTML of the description without running its code', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) problems.push(message.text());
  });

  await page.goto('/podcast/7/episode/1000', { waitUntil: 'networkidle' });

  await expect(page.locator('strong', { hasText: 'episode 1' })).toBeVisible();
  expect(await page.evaluate(() => 'hacked' in window)).toBe(false);
  expect(problems).toEqual([]);
});

test('the sidebar returns to the podcast without another request', async ({
  page,
  appleRequests,
}) => {
  await page.goto('/podcast/7/episode/1001', { waitUntil: 'networkidle' });

  await page.getByRole('complementary').getByRole('link').click();

  await expect(page).toHaveURL('/podcast/7');
  await expect(page.getByRole('heading', { name: 'Episodes: 66' })).toBeVisible();
  expect(appleRequests).toEqual([]);
});

test('keeps the podcast visible when the episode is not available', async ({ page }) => {
  const response = await page.goto('/podcast/7/episode/1');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Episode not available' })).toBeVisible();
  await expect(page.getByRole('complementary')).toContainText('Podcast 7');
});
