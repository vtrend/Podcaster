import { expect, test } from 'vitest';
import { createMemoryStore } from './memoryStore';

test('drops the oldest write when it exceeds its limit', () => {
  const store = createMemoryStore(2);
  store.write('a', { data: 1, requestedAt: 1 });
  store.write('b', { data: 1, requestedAt: 1 });
  store.write('a', { data: 2, requestedAt: 2 });

  store.write('c', { data: 1, requestedAt: 3 });

  expect(store.read('a')).toEqual({ data: 2, requestedAt: 2 });
  expect(store.read('b')).toBeNull();
  expect(store.read('c')).not.toBeNull();
});
