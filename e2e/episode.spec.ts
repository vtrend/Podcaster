import { expect, test } from './support/test.ts';

test('interprets the HTML of the description without running its code', async ({ page }) => {
  await page.goto('/podcast/7/episode/1000', { waitUntil: 'networkidle' });

  await expect(page.locator('strong', { hasText: 'episode 1' })).toBeVisible();
  expect(await page.evaluate(() => 'hacked' in window)).toBe(false);
});

test('the sidebar returns to the podcast without another request', async ({
  page,
  appleRequests,
}) => {
  await page.goto('/podcast/7/episode/1001', { waitUntil: 'networkidle' });

  await page.getByRole('complementary').getByRole('link').click();

  await expect(page).toHaveURL('/podcast/7');
  await expect(page.getByRole('heading', { name: 'Episodes: 66' })).toBeVisible();
  expect(appleRequests).toHaveLength(2);
});

test('keeps the podcast visible when the episode is not available', async ({ page }) => {
  const response = await page.goto('/podcast/7/episode/1');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Episode not available' })).toBeVisible();
  await expect(page.getByRole('complementary')).toContainText('Podcast 7');
});
