import { useMemo } from 'react';
import { toSafeHtml } from '@/ui/format/toSafeHtml';
import styles from './EpisodeDescription.module.css';

export function EpisodeDescription({ description }: { description: string }) {
  const html = useMemo(() => toSafeHtml(description), [description]);

  return (
    <div
      className={styles.description}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: toSafeHtml has sanitized it.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
