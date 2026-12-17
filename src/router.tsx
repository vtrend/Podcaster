import { createRouter as createTanStackRouter } from '@tanstack/react-router';
import { ErrorPage } from '@/ui/pages/ErrorPage';
import { routeTree } from './routeTree.gen';

export function getRouter() {
  const router = createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    defaultErrorComponent: ErrorPage,
    // Apple limits the requests per minute, so hovering over the podcasts must not load them.
    defaultPreload: false,
  });

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
