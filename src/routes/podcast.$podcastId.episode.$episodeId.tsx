import { createFileRoute } from '@tanstack/react-router';

// Provisional: the episode view comes in the next stage.
export const Route = createFileRoute('/podcast/$podcastId/episode/$episodeId')({
  component: () => <h2>Episode {Route.useParams().episodeId}</h2>,
});
