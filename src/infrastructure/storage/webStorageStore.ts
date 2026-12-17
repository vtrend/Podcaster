import type { SnapshotStore } from '@/application/ports';
import type { Snapshot } from '@/domain/snapshot';
import { createMemoryStore } from './memoryStore';

const ROOT_PREFIX = 'podcaster:';
const PREFIX = `${ROOT_PREFIX}v1:`;

/** Resolve lazily: even accessing window.localStorage may throw a SecurityError. */
export function createWebStorageStore(access: Storage | (() => Storage)): SnapshotStore {
  const fallback = createMemoryStore();
  let unavailable = false;
  const storage = () => (typeof access === 'function' ? access() : access);

  function readRaw(target: Storage, key: string): Snapshot<unknown> | null {
    const value: unknown = JSON.parse(target.getItem(key) ?? 'null');
    return isSnapshot(value) ? value : null;
  }

  function removeOldest(target: Storage): boolean {
    const keys = Array.from({ length: target.length }, (_, i) => target.key(i)).filter(
      (key): key is string => key?.startsWith(ROOT_PREFIX) ?? false,
    );
    const age = (key: string) => {
      try {
        return key.startsWith(PREFIX) ? (readRaw(target, key)?.requestedAt ?? 0) : 0;
      } catch {
        return 0;
      }
    };
    const [oldest] = keys.sort((a, b) => age(a) - age(b));
    if (!oldest) return false;
    target.removeItem(oldest);
    return true;
  }

  return {
    read<T>(key: string): Snapshot<T> | null {
      if (unavailable) return fallback.read<T>(key);
      try {
        return readRaw(storage(), PREFIX + key) as Snapshot<T> | null;
      } catch {
        return fallback.read<T>(key);
      }
    },
    write(key, snapshot) {
      fallback.write(key, snapshot);
      if (unavailable) return;
      try {
        const target = storage();
        const value = JSON.stringify(snapshot);
        while (true) {
          try {
            target.setItem(PREFIX + key, value);
            return;
          } catch (error) {
            // Only quota failures justify deleting cached entries.
            if (
              !(error instanceof DOMException) ||
              error.name !== 'QuotaExceededError' ||
              !removeOldest(target)
            )
              throw error;
          }
        }
      } catch (error) {
        unavailable = true;
        console.error('Persistent storage unavailable; using memory', error);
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
    typeof value.requestedAt === 'number' &&
    Number.isFinite(value.requestedAt) &&
    value.requestedAt >= 0
  );
}
