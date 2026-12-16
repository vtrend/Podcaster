import { useRouterState } from '@tanstack/react-router';

/** True from the start of a client navigation until the new view is ready. */
export function useIsNavigating(): boolean {
  return useRouterState({ select: ({ status }) => status === 'pending' });
}
