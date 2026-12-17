import { Link } from '@tanstack/react-router';
import type { Episode } from '@/domain/podcast';
import { formatDate } from '@/ui/format/formatDate';
import { formatDuration } from '@/ui/format/formatDuration';
import styles from './EpisodeTable.module.css';

interface EpisodeTableProps {
  podcastId: string;
  episodes: Episode[];
}

export function EpisodeTable({ podcastId, episodes }: EpisodeTableProps) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Title</th>
          <th scope="col">Date</th>
          <th scope="col" className={styles.duration}>
            Duration
          </th>
        </tr>
      </thead>
      <tbody>
        {episodes.map((episode) => (
          <tr key={episode.id}>
            <td className={styles.title}>
              <Link
                to="/podcast/$podcastId/episode/$episodeId"
                params={{ podcastId, episodeId: episode.id }}
              >
                {episode.title}
              </Link>
            </td>
            <td>
              <time dateTime={episode.publishedAt}>{formatDate(episode.publishedAt)}</time>
            </td>
            <td className={styles.duration}>{formatDuration(episode.durationMs)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
