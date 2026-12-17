import styles from './AudioPlayer.module.css';

interface AudioPlayerProps {
  title: string;
  url: string | null;
}

export function AudioPlayer({ title, url }: AudioPlayerProps) {
  if (!url) return <p className={styles.player}>This episode has no audio available.</p>;

  return (
    // biome-ignore lint/a11y/useMediaCaption: Apple does not provide transcriptions.
    <audio className={styles.player} src={url} aria-label={title} preload="metadata" controls />
  );
}
