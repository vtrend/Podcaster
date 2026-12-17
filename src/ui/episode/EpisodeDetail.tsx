import type { Episode } from '@/domain/podcast';
import { Card } from '@/ui/layout/Card';
import { AudioPlayer } from './AudioPlayer';
import { EpisodeDescription } from './EpisodeDescription';
import styles from './EpisodeDetail.module.css';

export function EpisodeDetail({ episode }: { episode: Episode }) {
  return (
    <Card as="section">
      <h2 className={styles.title}>{episode.title}</h2>
      <EpisodeDescription description={episode.description} />
      <AudioPlayer title={episode.title} url={episode.audioUrl} />
    </Card>
  );
}
