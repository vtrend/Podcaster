import styles from './PodcastFilter.module.css';

interface PodcastFilterProps {
  text: string;
  resultCount: number;
  onTextChange: (text: string) => void;
}

export function PodcastFilter({ text, resultCount, onTextChange }: PodcastFilterProps) {
  return (
    <search className={styles.filter}>
      <output className={styles.count} aria-label="Podcasts found">
        {resultCount}
      </output>
      <input
        className={styles.input}
        type="search"
        aria-label="Filter podcasts"
        placeholder="Filter podcasts..."
        autoComplete="off"
        value={text}
        onChange={(event) => onTextChange(event.target.value)}
      />
    </search>
  );
}
