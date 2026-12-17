import type { PodcastSource } from '@/application/ports';
import { toPodcastLookup, toTopPodcasts } from './appleMappers';
import { parseLookup, parseTopPodcasts } from './appleSchemas';

const BASE_URL = 'https://itunes.apple.com';
const TOP_PODCASTS_URL = `${BASE_URL}/us/rss/toppodcasts/limit=100/genre=1310/json`;
const EPISODES_LIMIT = 20;

export function createApplePodcastSource(): PodcastSource {
  return {
    async fetchTopPodcasts() {
      const podcasts = toTopPodcasts(parseTopPodcasts(await getJson(TOP_PODCASTS_URL)));
      // An empty list is a failure of the service: accepting it would store it for a day.
      if (podcasts.length === 0) throw new Error('Apple returned an empty list of podcasts');
      return podcasts;
    },

    async fetchPodcast(podcastId) {
      // Apple answers with a 400 to ids that are not numeric.
      if (!/^\d+$/.test(podcastId)) return null;
      return toPodcastLookup(parseLookup(await getJson(lookupUrl(podcastId))));
    },
  };
}

function lookupUrl(podcastId: string): string {
  const params = new URLSearchParams({
    id: podcastId,
    media: 'podcast',
    entity: 'podcastEpisode',
    limit: String(EPISODES_LIMIT),
  });
  return `${BASE_URL}/lookup?${params}`;
}

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Request to ${url} failed with status ${response.status}`);
  return response.json();
}
