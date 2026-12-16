import { createFileRoute } from '@tanstack/react-router';

// Provisional: the detail view comes in the next stage.
export const Route = createFileRoute('/podcast/$podcastId')({
  component: () => <h1>Podcast {Route.useParams().podcastId}</h1>,
});
