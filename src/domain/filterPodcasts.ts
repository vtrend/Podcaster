import type { Podcast } from './podcast';

/** Podcasts whose title or author contains the text, ignoring case and accents. */
export function filterPodcasts(podcasts: Podcast[], text: string): Podcast[] {
  const query = normalize(text);
  if (!query) return podcasts;
  return podcasts.filter(
    ({ title, author }) => normalize(title).includes(query) || normalize(author).includes(query),
  );
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}
