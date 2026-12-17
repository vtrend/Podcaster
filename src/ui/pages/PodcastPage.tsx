import type { ReactNode } from 'react';
import type { Podcast } from '@/domain/podcast';
import { PodcastSidebar } from '@/ui/podcasts/PodcastSidebar';
import styles from './PodcastPage.module.css';

interface PodcastPageProps {
  podcast: Podcast;
  children: ReactNode;
}

/** Frame shared by the podcast and episode views: the sidebar stays and the content changes. */
export function PodcastPage({ podcast, children }: PodcastPageProps) {
  return (
    <div className={styles.page}>
      <PodcastSidebar podcast={podcast} />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
