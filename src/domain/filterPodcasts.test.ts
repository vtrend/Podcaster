import { expect, test } from 'vitest';
import { buildPodcast } from '../../tests/builders/podcast';
import { filterPodcasts } from './filterPodcasts';

const exploder = buildPodcast({ id: '1', title: 'Song Exploder', author: 'Hrishikesh Hirway' });
const clublife = buildPodcast({ id: '2', title: 'CLUBLIFE', author: 'Tiësto' });
const podcasts = [exploder, clublife];

test.each([
  ['part of the title', 'explo', [exploder]],
  ['part of the author', 'hirway', [exploder]],
  ['a different case', 'clubLife', [clublife]],
  ['missing accents', 'tiesto', [clublife]],
  ['surrounding spaces', '  song ', [exploder]],
  ['an empty text', '   ', podcasts],
  ['a text without matches', 'jazz', []],
  ['regular expression characters', '.*', []],
])('accepts %s', (_, text, expected) => {
  expect(filterPodcasts(podcasts, text)).toEqual(expected);
});
