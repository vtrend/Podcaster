export interface Podcast {
  id: string;
  title: string;
  author: string;
  imageUrl: string;
  description: string;
}

export interface Episode {
  id: string;
  title: string;
  /** May contain HTML written by third parties: sanitize it before rendering. */
  description: string;
  /** ISO 8601 date. */
  publishedAt: string;
  /** Null when the publisher does not provide it. */
  durationMs: number | null;
  audioUrl: string | null;
}

export interface PodcastDetail {
  podcast: Podcast;
  /** Every episode the podcast has, which can be more than the ones listed. */
  episodeCount: number;
  /** Most recent episodes, newest first. */
  episodes: Episode[];
}
