import { createFileRoute, notFound } from '@tanstack/react-router';
import { podcastCatalog } from '@/composition/podcastCatalog';
import { EpisodeDetail } from '@/ui/episode/EpisodeDetail';
import { EpisodeNotFound } from '@/ui/episode/EpisodeNotFound';

export const Route = createFileRoute('/podcast/$podcastId/episode/$episodeId')({
  // The parent route asks for the same podcast, and the catalog shares the request.
  loader: async ({ params }) => {
    const podcast = await podcastCatalog.getPodcast(params.podcastId);
    const episode = podcast?.data.episodes.find(({ id }) => id === params.episodeId);
    if (!episode) throw notFound();
    return episode;
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.title} | Podcaster` }] : [],
  }),
  component: () => <EpisodeDetail episode={Route.useLoaderData()} />,
  notFoundComponent: EpisodeNotFound,
});
