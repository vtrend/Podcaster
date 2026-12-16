import type { SnapshotStore } from '@/application/ports';
import type { Snapshot } from '@/domain/snapshot';

const ROOT_PREFIX = 'podcaster:';
/** Change the version when the stored shape changes, so old data is ignored. */
const PREFIX = `${ROOT_PREFIX}v1:`;

/** Keeps the data in the browser between visits. A failing storage never breaks the app. */
export function createWebStorageStore(storage: Storage): SnapshotStore {
  function readRaw(storageKey: string): Snapshot<unknown> | null {
    try {
      const value: unknown = JSON.parse(storage.getItem(storageKey) ?? 'null');
      return isSnapshot(value) ? value : null;
    } catch {
      return null;
    }
  }

  function ownKeys(): string[] {
    return Array.from({ length: storage.length }, (_, index) => storage.key(index)).filter(
      (key): key is string => key?.startsWith(ROOT_PREFIX) ?? false,
    );
  }

  /** Unreadable entries and those from other versions go first, then the oldest. */
  function removeOldest(): boolean {
    const age = (key: string) => (key.startsWith(PREFIX) ? (readRaw(key)?.requestedAt ?? 0) : 0);
    const [oldest] = ownKeys().sort((a, b) => age(a) - age(b));
    if (!oldest) return false;
    storage.removeItem(oldest);
    return true;
  }

  return {
    read: <T>(key: string) => readRaw(PREFIX + key) as Snapshot<T> | null,

    write(key, snapshot) {
      const value = JSON.stringify(snapshot);
      let hasRoom = true;
      while (hasRoom) {
        try {
          storage.setItem(PREFIX + key, value);
          return;
        } catch (error) {
          hasRoom = removeOldest();
          if (!hasRoom) console.error('The data could not be stored', error);
        }
      }
    },
  };
}

function isSnapshot(value: unknown): value is Snapshot<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'data' in value &&
    'requestedAt' in value &&
    typeof value.requestedAt === 'number'
  );
}
