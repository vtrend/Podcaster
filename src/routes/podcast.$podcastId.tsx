import { createFileRoute, notFound, Outlet } from '@tanstack/react-router';
import { useEffect } from 'react';
import { podcastCatalog } from '@/composition/podcastCatalog';
import { NotFoundPage } from '@/ui/pages/NotFoundPage';
import { PodcastPage } from '@/ui/pages/PodcastPage';

export const Route = createFileRoute('/podcast/$podcastId')({
  loader: async ({ params }) => {
    const podcast = await podcastCatalog.getPodcast(params.podcastId);
    if (!podcast) throw notFound();
    return podcast;
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.data.podcast.title} | Podcaster` }] : [],
  }),
  component: PodcastRoute,
  notFoundComponent: NotFoundPage,
});

function PodcastRoute() {
  const podcast = Route.useLoaderData();

  // Data rendered by the server is stored too, so the browser does not request it again.
  useEffect(() => podcastCatalog.rememberPodcast(podcast), [podcast]);

  return (
    <PodcastPage podcast={podcast.data.podcast}>
      <Outlet />
    </PodcastPage>
  );
}
