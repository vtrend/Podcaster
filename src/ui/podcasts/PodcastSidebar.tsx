import { Link } from '@tanstack/react-router';
import type { Podcast } from '@/domain/podcast';
import { Card } from '@/ui/layout/Card';
import styles from './PodcastSidebar.module.css';

export function PodcastSidebar({ podcast }: { podcast: Podcast }) {
  return (
    <Card as="aside">
      <Link to="/podcast/$podcastId" params={{ podcastId: podcast.id }} className={styles.link}>
        <img className={styles.image} src={podcast.imageUrl} alt="" width={600} height={600} />
        <div className={styles.section}>
          <h1 className={styles.title}>{podcast.title}</h1>
          <p className={styles.author}>by {podcast.author}</p>
        </div>
      </Link>
      {podcast.description && (
        <div className={styles.section}>
          <h2 className={styles.descriptionTitle}>Description:</h2>
          <p className={styles.description}>{podcast.description}</p>
        </div>
      )}
    </Card>
  );
}
