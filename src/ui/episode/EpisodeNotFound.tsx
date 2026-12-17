import { Card } from '@/ui/layout/Card';

export function EpisodeNotFound() {
  return (
    <Card as="section">
      <h2>Episode not available</h2>
      <p>It does not exist or it is no longer among the most recent episodes of the podcast.</p>
    </Card>
  );
}
