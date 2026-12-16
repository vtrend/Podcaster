import { useIsNavigating } from '@/ui/hooks/useIsNavigating';
import styles from './NavigationIndicator.module.css';

export function NavigationIndicator() {
  const isNavigating = useIsNavigating();

  // The status region is always present: screen readers only announce changes inside it.
  return (
    <div role="status">
      {isNavigating && <span className={styles.dot} role="img" aria-label="Loading" />}
    </div>
  );
}
