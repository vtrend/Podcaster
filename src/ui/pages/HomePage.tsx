import type { Podcast } from '@/domain/podcast';
import { usePodcastFilter } from '@/ui/hooks/usePodcastFilter';
import { PodcastFilter } from '@/ui/podcasts/PodcastFilter';
import { PodcastGrid } from '@/ui/podcasts/PodcastGrid';
import styles from './HomePage.module.css';

export function HomePage({ podcasts }: { podcasts: Podcast[] }) {
  const { text, setText, filteredPodcasts } = usePodcastFilter(podcasts);

  return (
    <div className={styles.home}>
      {/* The design has no visible heading, but screen readers need one. */}
      <h1 className="visually-hidden">Music podcasts</h1>
      <PodcastFilter text={text} resultCount={filteredPodcasts.length} onTextChange={setText} />
      <PodcastGrid podcasts={filteredPodcasts} />
    </div>
  );
}
