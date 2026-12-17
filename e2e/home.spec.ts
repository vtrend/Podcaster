import { expect, test } from './support/test.ts';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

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

test('reuses client data across document loads', async ({ page, appleRequests }) => {
  await page.goto('/', { waitUntil: 'networkidle' });

  await page.goto('/unknown', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Podcaster' }).click();

  await expect(page.getByLabel('Podcasts found')).toHaveText('100');
  expect(appleRequests).toHaveLength(1);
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

test('shows the error in the console when the podcasts cannot be loaded', async ({
  page,
  consoleProblems,
}) => {
  await page.goto('/unknown', { waitUntil: 'networkidle' });
  await page.route('https://itunes.apple.com/**', (route) => route.fulfill({ status: 503 }));

  await page.getByRole('link', { name: 'Podcaster' }).click();

  await expect(page.getByRole('heading', { name: 'Something went wrong' })).toBeVisible();
  expect(consoleProblems.join()).toContain('Error: Request to');
});

test('reloads all data routes from client cache even with server Apple requests forbidden', async ({
  page,
  appleRequests,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Podcast 7 Author' }).click();
  await expect(page.getByRole('heading', { name: 'Episodes: 66' })).toBeVisible();
  expect(appleRequests).toHaveLength(2);
  for (const path of ['/', '/podcast/7', '/podcast/7/episode/1000']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.getByRole('searchbox').or(page.getByRole('complementary'))).toBeVisible();
  }
  expect(appleRequests).toHaveLength(2);
});

test('continues navigating with blocked localStorage and requests each resource only once', async ({
  page,
  appleRequests,
  consoleProblems,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError');
      },
    }),
  );
  await page.goto('/', { waitUntil: 'networkidle' });
  for (let i = 0; i < 2; i++) {
    await page.getByRole('link', { name: 'Podcast 7 Author' }).click();
    await expect(page.getByRole('heading', { name: 'Episodes: 66' })).toBeVisible();
    await page.getByRole('link', { name: 'Podcaster' }).click();
  }
  expect(appleRequests).toHaveLength(2);
  expect(consoleProblems.join()).toContain('using memory');
});

test('renders the common layout on the server without podcast data', async ({ request }) => {
  const html = await (await request.get('/')).text();
  expect(html).toContain('Podcaster');
  expect(html).not.toContain('Podcast 7');
});

test('replaces corrupted cached resources instead of crashing', async ({ page, appleRequests }) => {
  await page.goto('/unknown');
  await page.evaluate(() => {
    localStorage.setItem(
      'podcaster:v1:top-podcasts',
      JSON.stringify({ data: null, requestedAt: Date.now() }),
    );
    localStorage.setItem(
      'podcaster:v1:podcast:7',
      JSON.stringify({ data: { podcast: null, episodes: [] }, requestedAt: Date.now() }),
    );
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Podcast 7 Author' }).click();
  await expect(page.getByRole('heading', { name: 'Episodes: 66' })).toBeVisible();
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Episodes: 66' })).toBeVisible();
  expect(appleRequests).toHaveLength(2);
});
