import { describe, expect, test, vi } from 'vitest';
import { createMemoryStore } from '@/infrastructure/storage/memoryStore';
import { buildEpisode, buildPodcast, buildPodcastDetail } from '../../tests/builders/podcast';
import { createPodcastCatalog } from './podcastCatalog';
import type { PodcastLookup, PodcastSource } from './ports';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const START = Date.UTC(2026, 0, 1);

function buildLookup(): PodcastLookup {
  const { description: _, ...podcast } = buildPodcast();
  return { podcast, episodeCount: 66, episodes: [buildEpisode()] };
}

function setup() {
  let time = START;
  const source = {
    fetchTopPodcasts: vi.fn<PodcastSource['fetchTopPodcasts']>(async () => [buildPodcast()]),
    fetchPodcast: vi.fn<PodcastSource['fetchPodcast']>(async (id) => {
      const lookup = buildLookup();
      return { ...lookup, podcast: { ...lookup.podcast, id } };
    }),
  };
  const catalog = createPodcastCatalog({ source, store: createMemoryStore(), now: () => time });
  const clock = {
    advance: (ms: number) => {
      time += ms;
    },
  };
  return { catalog, source, clock };
}

describe('getTopPodcasts', () => {
  test('returns the podcasts with the date they were requested', async () => {
    const { catalog } = setup();

    expect(await catalog.getTopPodcasts()).toEqual({
      data: [buildPodcast()],
      requestedAt: START,
    });
  });

  test('does not request again within a day', async () => {
    const { catalog, source, clock } = setup();
    await catalog.getTopPodcasts();

    clock.advance(ONE_DAY_MS);
    await catalog.getTopPodcasts();

    expect(source.fetchTopPodcasts).toHaveBeenCalledTimes(1);
  });

  test('requests again when more than a day has passed', async () => {
    const { catalog, source, clock } = setup();
    await catalog.getTopPodcasts();

    clock.advance(ONE_DAY_MS + 1);
    await catalog.getTopPodcasts();

    expect(source.fetchTopPodcasts).toHaveBeenCalledTimes(2);
  });

  test('requests again when the stored date is in the future', async () => {
    const { catalog, source, clock } = setup();
    await catalog.getTopPodcasts();

    clock.advance(-1);
    await catalog.getTopPodcasts();

    expect(source.fetchTopPodcasts).toHaveBeenCalledTimes(2);
  });

  test('shares one request between simultaneous calls', async () => {
    const { catalog, source } = setup();

    await Promise.all([catalog.getTopPodcasts(), catalog.getTopPodcasts()]);

    expect(source.fetchTopPodcasts).toHaveBeenCalledTimes(1);
  });

  test('does not store failures', async () => {
    const { catalog, source } = setup();
    source.fetchTopPodcasts.mockRejectedValueOnce(new Error('Network down'));

    await expect(catalog.getTopPodcasts()).rejects.toThrow('Network down');
    expect((await catalog.getTopPodcasts()).data).toEqual([buildPodcast()]);
  });
});

describe('getPodcast', () => {
  test('completes the podcast with the description of the top list', async () => {
    const { catalog } = setup();

    expect((await catalog.getPodcast('934552872'))?.data).toEqual(buildPodcastDetail());
  });

  test('leaves the description empty when the podcast is not in the top list', async () => {
    const { catalog, source } = setup();
    source.fetchTopPodcasts.mockResolvedValue([buildPodcast({ id: '1' })]);

    expect((await catalog.getPodcast('934552872'))?.data.podcast.description).toBe('');
  });

  test('requests each podcast once a day', async () => {
    const { catalog, source, clock } = setup();
    await catalog.getPodcast('934552872');
    await catalog.getPodcast('934552872');
    await catalog.getPodcast('2');
    expect(source.fetchPodcast.mock.calls).toEqual([['934552872'], ['2']]);

    clock.advance(ONE_DAY_MS + 1);
    await catalog.getPodcast('934552872');
    expect(source.fetchPodcast).toHaveBeenCalledTimes(3);
  });

  test('returns null, without storing it, when the podcast does not exist', async () => {
    const { catalog, source } = setup();
    source.fetchPodcast.mockResolvedValue(null);

    expect(await catalog.getPodcast('1')).toBeNull();
    await catalog.getPodcast('1');

    expect(source.fetchPodcast).toHaveBeenCalledTimes(2);
  });
});

test.each([null, {}, [{ id: '1' }], []])('refetches invalid cached top data: %j', async (data) => {
  const source = {
    fetchTopPodcasts: vi.fn(async () => [buildPodcast()]),
    fetchPodcast: vi.fn(async () => buildLookup()),
  };
  const store = createMemoryStore();
  store.write('top-podcasts', { data, requestedAt: START });
  const catalog = createPodcastCatalog({ source, store, now: () => START });
  expect((await catalog.getTopPodcasts()).data).toEqual([buildPodcast()]);
  expect(source.fetchTopPodcasts).toHaveBeenCalledOnce();
});

test.each([
  { ...buildPodcastDetail(), episodes: [buildEpisode({ durationMs: -1 })] },
  { ...buildPodcastDetail(), episodes: [buildEpisode({ publishedAt: 'invalid' })] },
  { ...buildPodcastDetail(), podcast: buildPodcast({ id: '2' }) },
])('refetches invalid cached podcast data', async (data) => {
  const source = {
    fetchTopPodcasts: vi.fn(async () => [buildPodcast()]),
    fetchPodcast: vi.fn(async () => buildLookup()),
  };
  const store = createMemoryStore();
  store.write('podcast:934552872', { data, requestedAt: START });
  const catalog = createPodcastCatalog({ source, store, now: () => START });
  expect((await catalog.getPodcast('934552872'))?.data).toEqual(buildPodcastDetail());
  expect(source.fetchPodcast).toHaveBeenCalledOnce();
});
