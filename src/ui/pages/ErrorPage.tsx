import type { ErrorComponentProps } from '@tanstack/react-router';
import { useEffect } from 'react';

export function ErrorPage({ error }: ErrorComponentProps) {
  // Also covers errors that happened on the server, which the browser has not logged.
  useEffect(() => console.error(error), [error]);

  return <h1>Something went wrong</h1>;
}
