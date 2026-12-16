import type { Episode, Podcast, PodcastDetail } from '@/domain/podcast';

export function buildPodcast(overrides: Partial<Podcast> = {}): Podcast {
  return {
    id: '934552872',
    title: 'Song Exploder',
    author: 'Hrishikesh Hirway',
    imageUrl: 'https://example.com/song-exploder.png',
    description: 'Musicians take apart their songs.',
    ...overrides,
  };
}

export function buildEpisode(overrides: Partial<Episode> = {}): Episode {
  return {
    id: '1000',
    title: 'Wilco - Magnetized',
    description: 'Jeff Tweedy breaks down the song.',
    publishedAt: '2015-12-03T10:00:00Z',
    durationMs: 928_000,
    audioUrl: 'https://example.com/magnetized.mp3',
    ...overrides,
  };
}

export function buildPodcastDetail(overrides: Partial<PodcastDetail> = {}): PodcastDetail {
  return {
    podcast: buildPodcast(),
    episodeCount: 66,
    episodes: [buildEpisode()],
    ...overrides,
  };
}
