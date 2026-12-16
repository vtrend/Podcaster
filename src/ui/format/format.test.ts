import { expect, test } from 'vitest';
import { formatDate } from './formatDate';
import { formatDuration } from './formatDuration';

test.each([
  [840_000, '14:00'],
  [65_999, '1:05'],
  [3_723_000, '1:02:03'],
  [0, '0:00'],
  [null, '-'],
])('formats a duration of %s ms as %s', (durationMs, expected) => {
  expect(formatDuration(durationMs)).toBe(expected);
});

test.each([
  ['2016-03-01T10:00:00Z', '1/3/2016'],
  ['2015-12-31T23:59:59Z', '31/12/2015'],
  ['not a date', '-'],
])('formats the date %s as %s', (isoDate, expected) => {
  expect(formatDate(isoDate)).toBe(expected);
});
