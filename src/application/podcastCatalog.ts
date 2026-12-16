import type { Podcast, PodcastDetail } from '@/domain/podcast';
import { isFresh, type Snapshot } from '@/domain/snapshot';
import type { PodcastSource, SnapshotStore } from './ports';

const TOP_PODCASTS_KEY = 'top-podcasts';
const podcastKey = (podcastId: string) => `podcast:${podcastId}`;

interface Dependencies {
  source: PodcastSource;
  store: SnapshotStore;
  now?: () => number;
}

export interface PodcastCatalog {
  getTopPodcasts(): Promise<Snapshot<Podcast[]>>;
  /** Resolves to null when the podcast does not exist. */
  getPodcast(podcastId: string): Promise<Snapshot<PodcastDetail> | null>;
  /** Stores data obtained elsewhere (the SSR response), keeping its original request date. */
  rememberTopPodcasts(snapshot: Snapshot<Podcast[]>): void;
  rememberPodcast(snapshot: Snapshot<PodcastDetail>): void;
}

export function createPodcastCatalog({
  source,
  store,
  now = Date.now,
}: Dependencies): PodcastCatalog {
  const pending = new Map<string, Promise<Snapshot<unknown> | null>>();

  /** Stored data while it is fresh; otherwise a single request, shared by concurrent callers. */
  function load<T>(key: string, request: () => Promise<T | null>): Promise<Snapshot<T> | null> {
    const stored = store.read<T>(key);
    if (stored && isFresh(stored, now())) return Promise.resolve(stored);

    const ongoing = pending.get(key);
    if (ongoing) return ongoing as Promise<Snapshot<T> | null>;

    const requestedAt = now();
    const loading = request()
      .then((data) => {
        if (data === null) return null;
        const snapshot = { data, requestedAt };
        store.write(key, snapshot);
        return snapshot;
      })
      .finally(() => pending.delete(key));

    pending.set(key, loading);
    return loading;
  }

  function remember<T>(key: string, snapshot: Snapshot<T>): void {
    const stored = store.read<T>(key);
    if (!isFresh(snapshot, now())) return;
    if (stored && isFresh(stored, now()) && stored.requestedAt >= snapshot.requestedAt) return;
    store.write(key, snapshot);
  }

  async function getTopPodcasts(): Promise<Snapshot<Podcast[]>> {
    const snapshot = await load(TOP_PODCASTS_KEY, source.fetchTopPodcasts);
    if (!snapshot) throw new Error('The top podcasts list is not available');
    return snapshot;
  }

  /** The description only exists in the top list, so podcasts outside it have none. */
  async function requestPodcast(podcastId: string): Promise<PodcastDetail | null> {
    const [lookup, top] = await Promise.all([source.fetchPodcast(podcastId), getTopPodcasts()]);
    if (!lookup) return null;

    const description = top.data.find(({ id }) => id === podcastId)?.description ?? '';
    return { ...lookup, podcast: { ...lookup.podcast, description } };
  }

  return {
    getTopPodcasts,
    getPodcast: (podcastId) => load(podcastKey(podcastId), () => requestPodcast(podcastId)),
    rememberTopPodcasts: (snapshot) => remember(TOP_PODCASTS_KEY, snapshot),
    rememberPodcast: (snapshot) => remember(podcastKey(snapshot.data.podcast.id), snapshot),
  };
}
