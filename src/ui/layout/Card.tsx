import type { ReactNode } from 'react';
import styles from './Card.module.css';

interface CardProps {
  as?: 'div' | 'aside' | 'section';
  children: ReactNode;
}

export function Card({ as: Element = 'div', children }: CardProps) {
  return <Element className={styles.card}>{children}</Element>;
}
