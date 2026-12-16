/** Only the fields the application uses from Apple's responses. */

interface Label {
  label: string;
}

export interface TopPodcastEntryDto {
  id: { attributes: { 'im:id': string } };
  'im:name': Label;
  'im:artist': Label;
  'im:image': Label[];
  summary?: Label;
}

export interface TopPodcastsDto {
  feed: { entry?: TopPodcastEntryDto[] };
}

export interface PodcastDto {
  wrapperType: 'track';
  collectionId: number;
  collectionName: string;
  artistName: string;
  artworkUrl600: string;
  trackCount: number;
}

export interface EpisodeDto {
  wrapperType: 'podcastEpisode';
  trackId: number;
  trackName: string;
  releaseDate: string;
  description?: string;
  trackTimeMillis?: number;
  episodeUrl?: string;
}

export interface LookupDto {
  results: (PodcastDto | EpisodeDto)[];
}
