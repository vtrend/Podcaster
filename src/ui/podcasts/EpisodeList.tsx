import type { PodcastDetail } from '@/domain/podcast';
import { Card } from '@/ui/layout/Card';
import styles from './EpisodeList.module.css';
import { EpisodeTable } from './EpisodeTable';

export function EpisodeList({ podcast, episodeCount, episodes }: PodcastDetail) {
  const isPartial = episodes.length < episodeCount;

  return (
    <>
      <Card>
        <h2 className={styles.count}>Episodes: {episodeCount}</h2>
      </Card>
      <Card>
        <EpisodeTable podcastId={podcast.id} episodes={episodes} />
        {isPartial && (
          <p className={styles.note}>Showing the {episodes.length} most recent episodes</p>
        )}
      </Card>
    </>
  );
}
