import { createIsomorphicFn } from '@tanstack/react-start';
import { createPodcastCatalog } from '@/application/podcastCatalog';
import { createApplePodcastSource } from '@/infrastructure/apple/applePodcastSource';
import { createMemoryStore } from '@/infrastructure/storage/memoryStore';
import { createWebStorageStore } from '@/infrastructure/storage/webStorageStore';

const createStore = createIsomorphicFn()
  .server(() => createMemoryStore())
  .client(() => createWebStorageStore(() => window.localStorage));

/** The only place where the application chooses its implementations. */
export const podcastCatalog = createPodcastCatalog({
  source: createApplePodcastSource(),
  store: createStore(),
});
