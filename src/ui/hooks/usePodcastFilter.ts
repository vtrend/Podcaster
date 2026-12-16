import { useMemo } from 'react';
import { filterPodcasts } from '@/domain/filterPodcasts';
import type { Podcast } from '@/domain/podcast';
import { usePodcastFilterState } from '@/ui/state/PodcastFilterContext';

export function usePodcastFilter(podcasts: Podcast[]) {
  const { text, setText } = usePodcastFilterState();
  const filteredPodcasts = useMemo(() => filterPodcasts(podcasts, text), [podcasts, text]);

  return { text, setText, filteredPodcasts };
}
