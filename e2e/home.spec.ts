import { expect, test } from './support/test.ts';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

test('the server sends the podcasts already rendered', async ({ request }) => {
  const html = await (await request.get('/')).text();

  expect(html.match(/href="\/podcast\/\d+"/g)).toHaveLength(100);
});

test('filters by title and author while typing', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const cards = page.getByRole('main').getByRole('link');
  const filter = page.getByRole('searchbox', { name: 'Filter podcasts' });
  await expect(cards).toHaveCount(100);

  await filter.fill('podcast 10');
  await expect(cards).toHaveCount(2);
  await expect(page.getByLabel('Podcasts found')).toHaveText('2');

  await filter.fill('tiesto');
  await expect(cards).toHaveCount(1);
});

test('opens a podcast without reloading and keeps the filter on return', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => Object.assign(window, { sameDocument: true }));
  await page.getByRole('searchbox').fill('tiesto');

  await page.getByRole('main').getByRole('link').click();
  await expect(page).toHaveURL('/podcast/1');

  await page.getByRole('link', { name: 'Podcaster' }).click();
  await expect(page.getByRole('searchbox')).toHaveValue('tiesto');
  expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true);
});

test('stores the server data, so the browser does not request it', async ({
  page,
  appleRequests,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' });

  await page.goto('/unknown', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Podcaster' }).click();

  await expect(page.getByLabel('Podcasts found')).toHaveText('100');
  expect(appleRequests).toEqual([]);
});

test('requests the podcasts again when a day has passed', async ({ page, appleRequests }) => {
  await page.goto('/unknown', { waitUntil: 'networkidle' });
  const title = page.getByRole('link', { name: 'Podcaster' });
  const visitHome = async () => {
    await title.click();
    await expect(page.getByLabel('Podcasts found')).toHaveText('100');
    await page.goto('/unknown', { waitUntil: 'networkidle' });
  };

  await visitHome();
  await visitHome();
  expect(appleRequests).toHaveLength(1);

  await page.evaluate((ageMs) => {
    const key = 'podcaster:v1:top-podcasts';
    const snapshot = JSON.parse(localStorage.getItem(key) ?? '');
    localStorage.setItem(key, JSON.stringify({ ...snapshot, requestedAt: Date.now() - ageMs }));
  }, ONE_DAY_MS + 1);
  await visitHome();
  expect(appleRequests).toHaveLength(2);
});

test('shows the error in the console when the podcasts cannot be loaded', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.goto('/unknown', { waitUntil: 'networkidle' });
  await page.route('https://itunes.apple.com/**', (route) => route.fulfill({ status: 503 }));

  await page.getByRole('link', { name: 'Podcaster' }).click();

  await expect(page.getByRole('heading', { name: 'Something went wrong' })).toBeVisible();
  expect(errors.join()).toContain('Error: Request to');
});
