import { screen, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import type { PodcastDetail } from '@/domain/podcast';
import { EpisodeList } from '@/ui/podcasts/EpisodeList';
import { buildEpisode, buildPodcast, buildPodcastDetail } from '../../../tests/builders/podcast';
import { renderWithRouter } from '../../../tests/renderWithRouter';
import { PodcastPage } from './PodcastPage';

const renderDetail = (detail: PodcastDetail) =>
  renderWithRouter(
    <PodcastPage podcast={detail.podcast}>
      <EpisodeList {...detail} />
    </PodcastPage>,
  );

test('the sidebar shows the podcast and links to its detail', async () => {
  await renderDetail(buildPodcastDetail());

  const sidebar = within(screen.getByRole('complementary'));
  expect(sidebar.getByRole('heading', { name: 'Song Exploder' })).toBeInTheDocument();
  expect(sidebar.getByText('by Hrishikesh Hirway')).toBeInTheDocument();
  expect(sidebar.getByText('Musicians take apart their songs.')).toBeInTheDocument();
  expect(sidebar.getByRole('link')).toHaveAttribute('href', '/podcast/934552872');
});

test('omits the description section when there is none', async () => {
  await renderDetail(buildPodcastDetail({ podcast: buildPodcast({ description: '' }) }));

  expect(screen.queryByText('Description:')).not.toBeInTheDocument();
});

test('lists the title, date and duration of each episode', async () => {
  await renderDetail(
    buildPodcastDetail({
      episodes: [buildEpisode(), buildEpisode({ id: '1001', title: 'Untimed', durationMs: null })],
    }),
  );

  const rows = screen.getAllByRole('row').slice(1);
  expect(
    rows.map((row) =>
      within(row)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    ),
  ).toEqual([
    ['Wilco - Magnetized', '3/12/2015', '15:28'],
    ['Untimed', '3/12/2015', '-'],
  ]);
  expect(screen.getByRole('link', { name: 'Untimed' })).toHaveAttribute(
    'href',
    '/podcast/934552872/episode/1001',
  );
});

test('shows the total of episodes and says when the list is partial', async () => {
  await renderDetail(buildPodcastDetail({ episodeCount: 66 }));

  expect(screen.getByRole('heading', { name: 'Episodes: 66' })).toBeInTheDocument();
  expect(screen.getByText('Showing the 1 most recent episodes')).toBeInTheDocument();
});

test('does not mention a partial list when every episode is listed', async () => {
  await renderDetail(buildPodcastDetail({ episodeCount: 1 }));

  expect(screen.queryByText(/most recent/)).not.toBeInTheDocument();
});
