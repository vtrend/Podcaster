import * as z from 'zod/mini';

/** Only the fields the application uses: other changes in Apple's responses are harmless. */

const label = z.object({ label: z.string() });
const count = z.int().check(z.nonnegative());
const date = z
  .string()
  .check(z.refine((value) => Number.isFinite(Date.parse(value)), 'Expected a date'));

const topPodcastEntry = z.object({
  id: z.object({
    attributes: z.object({ 'im:id': z.string().check(z.regex(/^\d+$/)) }),
  }),
  'im:name': label,
  'im:artist': label,
  'im:image': z.array(label),
  summary: z.optional(label),
});

const topPodcasts = z.object({
  feed: z.object({ entry: z.optional(z.array(z.unknown())) }),
});

const podcast = z.object({
  wrapperType: z.literal('track'),
  collectionId: count,
  collectionName: z.string(),
  artistName: z.string(),
  artworkUrl600: z.string(),
  trackCount: count,
});

const episode = z.object({
  wrapperType: z.literal('podcastEpisode'),
  trackId: count,
  trackName: z.string(),
  releaseDate: date,
  description: z.optional(z.string()),
  trackTimeMillis: z.optional(count),
  episodeUrl: z.optional(z.string()),
});

const lookup = z.object({ results: z.array(z.unknown()) });
const podcastMark = z.object({ wrapperType: z.literal('track') });

export type TopPodcastEntryDto = z.infer<typeof topPodcastEntry>;
export type PodcastDto = z.infer<typeof podcast>;
export type EpisodeDto = z.infer<typeof episode>;

export interface TopPodcastsDto {
  feed: { entry: TopPodcastEntryDto[] };
}

export interface LookupDto {
  results: (PodcastDto | EpisodeDto)[];
}

export function parseTopPodcasts(response: unknown): TopPodcastsDto {
  const { feed } = parse(topPodcasts, response, 'top podcasts');
  return { feed: { entry: parseItems(topPodcastEntry, feed.entry ?? [], 'podcast') } };
}

export function parseLookup(response: unknown): LookupDto {
  const { results } = parse(lookup, response, 'podcast');
  if (results.length === 0) return { results: [] };

  const isPodcast = (result: unknown) => z.safeParse(podcastMark, result).success;
  const podcasts = results.filter(isPodcast);
  if (podcasts.length !== 1) {
    throw new Error('Invalid Apple podcast response: expected exactly one podcast');
  }

  const episodes = results.filter((result) => !isPodcast(result));
  return {
    results: [parse(podcast, podcasts[0], 'podcast'), ...parseItems(episode, episodes, 'episode')],
  };
}

/** One wrong item must not hide the others, so it is left out with a warning. */
function parseItems<Schema extends z.ZodMiniType>(
  schema: Schema,
  items: unknown[],
  name: string,
): z.infer<Schema>[] {
  const problems: string[] = [];
  const validItems = items.flatMap((item) => {
    const result = z.safeParse(schema, item);
    if (result.success) return [result.data];
    problems.push(z.prettifyError(result.error));
    return [];
  });

  // When all of them are wrong the format has changed: an empty list would be stored for a day.
  if (problems.length > 0 && validItems.length === 0) {
    throw new Error(`Invalid Apple ${name} list:\n${problems[0]}`);
  }
  for (const problem of problems) {
    console.warn(`Apple ${name} left out:\n${problem}`);
  }
  return validItems;
}

function parse<Schema extends z.ZodMiniType>(
  schema: Schema,
  response: unknown,
  name: string,
): z.infer<Schema> {
  const result = z.safeParse(schema, response);
  if (!result.success) {
    throw new Error(`Invalid Apple ${name} response:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
