import { Link } from '@tanstack/react-router';
import type { Podcast } from '@/domain/podcast';
import styles from './PodcastCard.module.css';

export function PodcastCard({ podcast }: { podcast: Podcast }) {
  return (
    <Link to="/podcast/$podcastId" params={{ podcastId: podcast.id }} className={styles.card}>
      <img
        className={styles.image}
        src={podcast.imageUrl}
        alt=""
        width={170}
        height={170}
        loading="lazy"
      />
      <h2 className={styles.title}>{podcast.title}</h2>
      <p className={styles.author}>Author: {podcast.author}</p>
    </Link>
  );
}
