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
  feed: z.object({ entry: z.optional(z.array(topPodcastEntry)) }),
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
export type TopPodcastsDto = z.infer<typeof topPodcasts>;
export type PodcastDto = z.infer<typeof podcast>;
export type EpisodeDto = z.infer<typeof episode>;

export interface LookupDto {
  results: (PodcastDto | EpisodeDto)[];
}

export function parseTopPodcasts(response: unknown): TopPodcastsDto {
  return parse(topPodcasts, response, 'top podcasts');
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
  return { results: [parse(podcast, podcasts[0], 'podcast'), ...parseEpisodes(episodes)] };
}

/** One wrong episode must not hide the rest of the podcast, so it is left out with a warning. */
function parseEpisodes(results: unknown[]): EpisodeDto[] {
  const problems: string[] = [];
  const episodes = results.flatMap((result) => {
    const { success, data, error } = z.safeParse(episode, result);
    if (success) return [data];
    problems.push(z.prettifyError(error));
    return [];
  });

  // When all of them are wrong the format has changed: an empty list would be stored for a day.
  if (problems.length > 0 && episodes.length === 0) {
    throw new Error(`Invalid Apple episodes response:
${problems[0]}`);
  }
  for (const problem of problems)
    console.warn(`Apple episode left out:
${problem}`);
  return episodes;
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
