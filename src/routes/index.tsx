import { createFileRoute } from '@tanstack/react-router';
import { podcastCatalog } from '@/composition/podcastCatalog';
import { HomePage } from '@/ui/pages/HomePage';

export const Route = createFileRoute('/')({
  // The server cannot inspect the browser cache, including on reload.
  ssr: false,
  loader: () => podcastCatalog.getTopPodcasts(),
  component: HomeRoute,
});

function HomeRoute() {
  const topPodcasts = Route.useLoaderData();

  return <HomePage podcasts={topPodcasts.data} />;
}
