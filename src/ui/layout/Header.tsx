import { Link } from '@tanstack/react-router';
import styles from './Header.module.css';
import { NavigationIndicator } from './NavigationIndicator';

export function Header() {
  return (
    <header className={styles.header}>
      <Link to="/" className={styles.title}>
        Podcaster
      </Link>
      <NavigationIndicator />
    </header>
  );
}
