/** Responses with the same shape as Apple's, so the e2e tests do not depend on its service. */

const IMAGE =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"%3E%3Crect width="170" height="170" fill="teal"/%3E%3C/svg%3E';

/** A WAV file without samples: valid audio that needs no network. */
const SILENT_AUDIO =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

const topPodcasts = {
  feed: {
    entry: Array.from({ length: 100 }, (_, index) => ({
      id: { attributes: { 'im:id': String(index + 1) } },
      'im:name': { label: `Podcast ${index + 1}` },
      'im:artist': { label: index === 0 ? 'Tiësto' : `Author ${index + 1}` },
      'im:image': [{ label: IMAGE }],
      summary: { label: `Description of podcast ${index + 1}` },
    })),
  },
};

function lookup(podcastId: string) {
  if (Number(podcastId) > 100) return { resultCount: 0, results: [] };

  const podcast = {
    wrapperType: 'track',
    collectionId: Number(podcastId),
    collectionName: `Podcast ${podcastId}`,
    artistName: `Author ${podcastId}`,
    artworkUrl600: IMAGE,
    trackCount: 66,
  };
  const episodes = Array.from({ length: 20 }, (_, index) => ({
    wrapperType: 'podcastEpisode',
    trackId: 1000 + index,
    trackName: `Episode ${index + 1}`,
    releaseDate: '2016-03-01T10:00:00Z',
    description: `<p>About <strong>episode ${index + 1}</strong></p><img src="x" onerror="window.hacked = true">`,
    episodeUrl: SILENT_AUDIO,
    // Some real episodes have no duration.
    ...(index > 0 && { trackTimeMillis: 840_000 }),
  }));
  return { resultCount: 21, results: [podcast, ...episodes] };
}

export const isAppleUrl = (url: string) => new URL(url).hostname === 'itunes.apple.com';

export function appleResponse(url: string): unknown {
  const { pathname, searchParams } = new URL(url);
  if (pathname.includes('/toppodcasts/')) return topPodcasts;
  if (pathname === '/lookup') return lookup(searchParams.get('id') ?? '');
  throw new Error(`There is no fixture for ${url}`);
}
