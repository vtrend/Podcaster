import type { SnapshotStore } from '@/application/ports';
import type { Snapshot } from '@/domain/snapshot';

const DEFAULT_MAX_ENTRIES = 200;

/** Shared by every request to the server, so its size is limited. */
export function createMemoryStore(maxEntries = DEFAULT_MAX_ENTRIES): SnapshotStore {
  const snapshots = new Map<string, Snapshot<unknown>>();

  return {
    read: <T>(key: string) => (snapshots.get(key) ?? null) as Snapshot<T> | null,

    write(key, snapshot) {
      // A Map keeps insertion order: reinserting leaves the oldest write first.
      snapshots.delete(key);
      snapshots.set(key, snapshot);
      const [oldest] = snapshots.keys();
      if (snapshots.size > maxEntries && oldest !== undefined) snapshots.delete(oldest);
    },
  };
}
