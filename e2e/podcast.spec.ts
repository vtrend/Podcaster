import { expect, test } from './support/test.ts';

for (const id of ['999', 'abc']) {
  test(`shows the not-found view when the podcast does not exist: ${id}`, async ({ page }) => {
    const response = await page.goto(`/podcast/${id}`);

    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  });
}

test('goes from the list to the podcast and to one of its episodes', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });

  await page.getByRole('link', { name: 'Podcast 7 Author' }).click();
  await expect(page.getByRole('heading', { name: 'Episodes: 66' })).toBeVisible();

  await page.getByRole('link', { name: 'Episode 2', exact: true }).click();
  await expect(page).toHaveURL('/podcast/7/episode/1001');
  await expect(page.getByRole('complementary')).toBeVisible();
});

test('requests each podcast only once a day', async ({ page, appleRequests }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const visitPodcast = async () => {
    await page.getByRole('link', { name: 'Podcast 7 Author' }).click();
    await expect(page.getByRole('heading', { name: 'Episodes: 66' })).toBeVisible();
    await page.getByRole('link', { name: 'Podcaster' }).click();
    await expect(page.getByRole('searchbox')).toBeVisible();
  };

  await visitPodcast();
  await visitPodcast();

  expect(appleRequests.filter((url) => new URL(url).pathname === '/lookup')).toHaveLength(1);
});

test('shows the indicator while the podcast loads', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const { promise: canContinue, resolve: finishLoading } = Promise.withResolvers<void>();
  await page.route('https://itunes.apple.com/lookup**', async (route) => {
    await canContinue;
    await route.fallback();
  });
  const indicator = page.getByRole('img', { name: 'Loading' });

  await page.getByRole('link', { name: 'Podcast 7 Author' }).click();
  await expect(indicator).toBeVisible();

  finishLoading();
  await expect(page.getByRole('heading', { name: 'Episodes: 66' })).toBeVisible();
  await expect(indicator).toBeHidden();
});
