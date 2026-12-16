import type { Podcast } from '@/domain/podcast';
import { PodcastCard } from './PodcastCard';
import styles from './PodcastGrid.module.css';

export function PodcastGrid({ podcasts }: { podcasts: Podcast[] }) {
  return (
    <ul className={styles.grid}>
      {podcasts.map((podcast) => (
        <li key={podcast.id}>
          <PodcastCard podcast={podcast} />
        </li>
      ))}
    </ul>
  );
}
