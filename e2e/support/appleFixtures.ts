/** Responses with the same shape as Apple's, so the e2e tests do not depend on its service. */

const IMAGE =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"%3E%3Crect width="170" height="170" fill="teal"/%3E%3C/svg%3E';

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

export const isAppleUrl = (url: string) => new URL(url).hostname === 'itunes.apple.com';

export function appleResponse(url: string): unknown {
  const { pathname } = new URL(url);
  if (pathname.includes('/toppodcasts/')) return topPodcasts;
  throw new Error(`There is no fixture for ${url}`);
}
