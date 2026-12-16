import { afterEach, describe, expect, test, vi } from 'vitest';
import { createApplePodcastSource } from './applePodcastSource';

const topEntry = {
  id: { label: 'https://podcasts.apple.com/id934552872', attributes: { 'im:id': '934552872' } },
  'im:name': { label: 'Song Exploder' },
  'im:artist': { label: 'Hrishikesh Hirway' },
  'im:image': [{ label: '55.png' }, { label: '60.png' }, { label: '170.png' }],
  summary: { label: 'Musicians take apart their songs.' },
};

const podcast = {
  wrapperType: 'track',
  kind: 'podcast',
  collectionId: 934552872,
  collectionName: 'Song Exploder',
  artistName: 'Hrishikesh Hirway',
  artworkUrl600: '600.png',
  trackCount: 566,
};

const episode = {
  wrapperType: 'podcastEpisode',
  kind: 'podcast-episode',
  trackId: 1000,
  trackName: 'Wilco - Magnetized',
  releaseDate: '2015-12-03T10:00:00Z',
  description: '<p>Jeff Tweedy</p>',
  trackTimeMillis: 928000,
  episodeUrl: 'magnetized.mp3',
};

function mockResponse(body: unknown, status = 200) {
  const fetchMock = vi.fn<typeof fetch>(async () => Response.json(body, { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe('fetchTopPodcasts', () => {
  test('maps the entries, using the largest image', async () => {
    mockResponse({ feed: { entry: [topEntry] } });

    expect(await createApplePodcastSource().fetchTopPodcasts()).toEqual([
      {
        id: '934552872',
        title: 'Song Exploder',
        author: 'Hrishikesh Hirway',
        imageUrl: '170.png',
        description: 'Musicians take apart their songs.',
      },
    ]);
  });

  test('rejects an empty list', async () => {
    mockResponse({ feed: {} });

    await expect(createApplePodcastSource().fetchTopPodcasts()).rejects.toThrow('empty list');
  });

  test('rejects when the service fails', async () => {
    mockResponse({}, 503);

    await expect(createApplePodcastSource().fetchTopPodcasts()).rejects.toThrow('status 503');
  });
});

describe('fetchPodcast', () => {
  test('separates the podcast from its episodes', async () => {
    const fetchMock = mockResponse({ resultCount: 2, results: [podcast, episode] });

    expect(await createApplePodcastSource().fetchPodcast('934552872')).toEqual({
      podcast: {
        id: '934552872',
        title: 'Song Exploder',
        author: 'Hrishikesh Hirway',
        imageUrl: '600.png',
      },
      episodeCount: 566,
      episodes: [
        {
          id: '1000',
          title: 'Wilco - Magnetized',
          description: '<p>Jeff Tweedy</p>',
          publishedAt: '2015-12-03T10:00:00Z',
          durationMs: 928000,
          audioUrl: 'magnetized.mp3',
        },
      ],
    });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://itunes.apple.com/lookup?id=934552872&media=podcast&entity=podcastEpisode&limit=20',
    );
  });

  test('accepts episodes without duration, audio or description', async () => {
    const { trackTimeMillis, episodeUrl, description, ...incomplete } = episode;
    mockResponse({ resultCount: 2, results: [podcast, incomplete] });

    const result = await createApplePodcastSource().fetchPodcast('934552872');

    expect(result?.episodes[0]).toMatchObject({
      durationMs: null,
      audioUrl: null,
      description: '',
    });
  });

  test('returns null when the podcast does not exist', async () => {
    mockResponse({ resultCount: 0, results: [] });

    expect(await createApplePodcastSource().fetchPodcast('1')).toBeNull();
  });

  test('does not request ids that are not numeric', async () => {
    const fetchMock = mockResponse({});

    expect(await createApplePodcastSource().fetchPodcast('abc')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
