import type { Episode, Podcast, PodcastDetail } from './podcast';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

export function isPodcast(value: unknown): value is Podcast {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    /^\d+$/.test(value.id) &&
    typeof value.title === 'string' &&
    typeof value.author === 'string' &&
    typeof value.imageUrl === 'string' &&
    typeof value.description === 'string'
  );
}

export function isEpisode(value: unknown): value is Episode {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    /^\d+$/.test(value.id) &&
    typeof value.title === 'string' &&
    typeof value.description === 'string' &&
    typeof value.publishedAt === 'string' &&
    Number.isFinite(Date.parse(value.publishedAt)) &&
    (value.durationMs === null || isCount(value.durationMs)) &&
    (value.audioUrl === null || typeof value.audioUrl === 'string')
  );
}

export function isPodcastList(value: unknown): value is Podcast[] {
  return Array.isArray(value) && value.length > 0 && value.every(isPodcast);
}

export function isPodcastDetail(value: unknown): value is PodcastDetail {
  return (
    isRecord(value) &&
    isPodcast(value.podcast) &&
    isCount(value.episodeCount) &&
    Array.isArray(value.episodes) &&
    value.episodes.every(isEpisode)
  );
}
