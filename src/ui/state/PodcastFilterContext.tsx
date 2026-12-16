import { createContext, type ReactNode, useContext, useMemo, useState } from 'react';

interface PodcastFilter {
  text: string;
  setText: (text: string) => void;
}

const PodcastFilterContext = createContext<PodcastFilter | null>(null);

/** Lives above the routes, so the filter survives a visit to a podcast. */
export function PodcastFilterProvider({ children }: { children: ReactNode }) {
  const [text, setText] = useState('');
  const value = useMemo(() => ({ text, setText }), [text]);

  return <PodcastFilterContext value={value}>{children}</PodcastFilterContext>;
}

export function usePodcastFilterState(): PodcastFilter {
  const filter = useContext(PodcastFilterContext);
  if (!filter) throw new Error('usePodcastFilterState needs a PodcastFilterProvider');
  return filter;
}
