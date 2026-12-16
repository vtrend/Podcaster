import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { AppLayout } from '@/ui/layout/AppLayout';
import { NotFoundPage } from '@/ui/pages/NotFoundPage';
import { PodcastFilterProvider } from '@/ui/state/PodcastFilterContext';
import globalCss from '@/ui/styles/global.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Podcaster' },
    ],
    links: [
      { rel: 'stylesheet', href: globalCss },
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
    ],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFoundPage,
});

function RootLayout() {
  return (
    <PodcastFilterProvider>
      <AppLayout>
        <Outlet />
      </AppLayout>
    </PodcastFilterProvider>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
