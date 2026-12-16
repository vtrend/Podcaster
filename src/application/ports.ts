import type { Podcast, PodcastDetail } from '@/domain/podcast';
import type { Snapshot } from '@/domain/snapshot';

/** The podcast as its own endpoint describes it, which has no description. */
export interface PodcastLookup extends Omit<PodcastDetail, 'podcast'> {
  podcast: Omit<Podcast, 'description'>;
}

export interface PodcastSource {
  fetchTopPodcasts(): Promise<Podcast[]>;
  /** Resolves to null when the podcast does not exist. */
  fetchPodcast(podcastId: string): Promise<PodcastLookup | null>;
}

export interface SnapshotStore {
  /** The caller is responsible for reading each key with the type it was written with. */
  read<T>(key: string): Snapshot<T> | null;
  write<T>(key: string, snapshot: Snapshot<T>): void;
}
