import { createFileRoute } from '@tanstack/react-router';
import { useEffect } from 'react';
import { podcastCatalog } from '@/composition/podcastCatalog';
import { HomePage } from '@/ui/pages/HomePage';

export const Route = createFileRoute('/')({
  // Runs on the server for the first view and in the browser for later navigations.
  loader: () => podcastCatalog.getTopPodcasts(),
  component: HomeRoute,
});

function HomeRoute() {
  const topPodcasts = Route.useLoaderData();

  // Data rendered by the server is stored too, so the browser does not request it again.
  useEffect(() => podcastCatalog.rememberTopPodcasts(topPodcasts), [topPodcasts]);

  return <HomePage podcasts={topPodcasts.data} />;
}
