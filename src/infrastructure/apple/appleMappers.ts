import type { PodcastLookup } from '@/application/ports';
import type { Episode, Podcast } from '@/domain/podcast';
import type {
  EpisodeDto,
  LookupDto,
  PodcastDto,
  TopPodcastEntryDto,
  TopPodcastsDto,
} from './appleSchemas';

export function toTopPodcasts({ feed }: TopPodcastsDto): Podcast[] {
  return (feed.entry ?? []).map(toPodcast);
}

export function toPodcastLookup({ results }: LookupDto): PodcastLookup | null {
  const podcast = results.find((result): result is PodcastDto => result.wrapperType === 'track');
  if (!podcast) return null;

  return {
    podcast: {
      id: String(podcast.collectionId),
      title: podcast.collectionName,
      author: podcast.artistName,
      imageUrl: podcast.artworkUrl600,
    },
    episodeCount: podcast.trackCount,
    episodes: results
      .filter((result): result is EpisodeDto => result.wrapperType === 'podcastEpisode')
      .map(toEpisode),
  };
}

function toPodcast(entry: TopPodcastEntryDto): Podcast {
  return {
    id: entry.id.attributes['im:id'],
    title: entry['im:name'].label,
    author: entry['im:artist'].label,
    // Apple sorts the images from smallest to largest.
    imageUrl: entry['im:image'].at(-1)?.label ?? '',
    description: entry.summary?.label ?? '',
  };
}

function toEpisode(episode: EpisodeDto): Episode {
  return {
    id: String(episode.trackId),
    title: episode.trackName,
    description: episode.description ?? '',
    publishedAt: episode.releaseDate,
    durationMs: episode.trackTimeMillis ?? null,
    audioUrl: episode.episodeUrl ?? null,
  };
}
