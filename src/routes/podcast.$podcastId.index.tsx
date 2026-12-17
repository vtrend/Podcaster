import { createFileRoute, getRouteApi } from '@tanstack/react-router';
import { EpisodeList } from '@/ui/podcasts/EpisodeList';

const podcastRoute = getRouteApi('/podcast/$podcastId');

export const Route = createFileRoute('/podcast/$podcastId/')({
  component: () => <EpisodeList {...podcastRoute.useLoaderData().data} />,
});
