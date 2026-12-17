import { beforeEach, expect, test, vi } from 'vitest';
import { createWebStorageStore } from './webStorageStore';

beforeEach(() => localStorage.clear());

/** A storage that only accepts a number of entries, like a full localStorage. */
function limitEntries(max: number) {
  const setItem = Storage.prototype.setItem;
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
    this: Storage,
    key: string,
    value: string,
  ) {
    if (this.getItem(key) === null && this.length >= max) {
      throw new DOMException('Full', 'QuotaExceededError');
    }
    setItem.call(this, key, value);
  });
}

test('keeps the data for later visits', () => {
  createWebStorageStore(localStorage).write('a', { data: [1], requestedAt: 1 });

  expect(createWebStorageStore(localStorage).read('a')).toEqual({ data: [1], requestedAt: 1 });
});

test.each(['{broken', '"text"', '{"data":1}'])('ignores invalid content: %s', (content) => {
  localStorage.setItem('podcaster:v1:a', content);

  expect(createWebStorageStore(localStorage).read('a')).toBeNull();
});

test('makes room by removing its oldest data and nothing else', () => {
  const store = createWebStorageStore(localStorage);
  localStorage.setItem('other-app', 'untouched');
  store.write('newer', { data: 1, requestedAt: 2 });
  store.write('older', { data: 1, requestedAt: 1 });
  limitEntries(3);

  store.write('latest', { data: 1, requestedAt: 3 });

  expect(store.read('older')).toBeNull();
  expect(store.read('newer')).not.toBeNull();
  expect(store.read('latest')).not.toBeNull();
  expect(localStorage.getItem('other-app')).toBe('untouched');
});

test('reports the error and continues when there is no way to store the data', () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  limitEntries(0);

  createWebStorageStore(localStorage).write('a', { data: 1, requestedAt: 1 });

  expect(consoleError).toHaveBeenCalledOnce();
});

test('uses memory when accessing localStorage itself is forbidden', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const store = createWebStorageStore(() => {
    throw new DOMException('Blocked', 'SecurityError');
  });
  expect(store.read('a')).toBeNull();
  expect(() => store.write('a', { data: 1, requestedAt: 1 })).not.toThrow();
  expect(store.read('a')).toEqual({ data: 1, requestedAt: 1 });
});

test.each(['length', 'key', 'removeItem'] as const)(
  'survives a failure in quota recovery: %s',
  (method) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    localStorage.setItem('podcaster:v1:old', JSON.stringify({ data: 0, requestedAt: 0 }));
    limitEntries(1);
    if (method === 'length')
      vi.spyOn(Storage.prototype, 'length', 'get').mockImplementation(() => {
        throw new Error('Blocked');
      });
    else
      vi.spyOn(Storage.prototype, method).mockImplementation(() => {
        throw new Error('Blocked');
      });
    const store = createWebStorageStore(localStorage);
    expect(() => store.write('a', { data: 1, requestedAt: 1 })).not.toThrow();
    expect(store.read('a')).toEqual({ data: 1, requestedAt: 1 });
  },
);

test('does not evict entries for a non-quota error', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  localStorage.setItem('podcaster:v1:old', JSON.stringify({ data: 0, requestedAt: 0 }));
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Blocked', 'SecurityError');
  });
  createWebStorageStore(localStorage).write('new', { data: 1, requestedAt: 1 });
  expect(localStorage.getItem('podcaster:v1:old')).not.toBeNull();
});
