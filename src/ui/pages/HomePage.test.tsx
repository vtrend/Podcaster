import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { PodcastFilterProvider } from '@/ui/state/PodcastFilterContext';
import { buildPodcast } from '../../../tests/builders/podcast';
import { renderWithRouter } from '../../../tests/renderWithRouter';
import { HomePage } from './HomePage';

const podcasts = [
  buildPodcast({ id: '1', title: 'Song Exploder', author: 'Hrishikesh Hirway' }),
  buildPodcast({ id: '2', title: 'Clublife', author: 'Tiësto' }),
];

const renderHome = () =>
  renderWithRouter(
    <PodcastFilterProvider>
      <HomePage podcasts={podcasts} />
    </PodcastFilterProvider>,
  );

test('lists every podcast with a link to its detail', async () => {
  await renderHome();

  const links = screen.getAllByRole('link');
  expect(links.map((link) => link.getAttribute('href'))).toEqual(['/podcast/1', '/podcast/2']);
  expect(within(links[0] as HTMLElement).getByText('Song Exploder')).toBeInTheDocument();
  expect(
    within(links[0] as HTMLElement).getByText('Author: Hrishikesh Hirway'),
  ).toBeInTheDocument();
  expect(screen.getByLabelText('Podcasts found')).toHaveTextContent('2');
});

test('filters on each key press and updates the count', async () => {
  await renderHome();
  const input = screen.getByRole('searchbox', { name: 'Filter podcasts' });

  await userEvent.type(input, 't');
  expect(screen.getAllByRole('link')).toHaveLength(1);
  expect(screen.getByText('Clublife')).toBeInTheDocument();
  expect(screen.getByLabelText('Podcasts found')).toHaveTextContent('1');

  await userEvent.clear(input);
  expect(screen.getAllByRole('link')).toHaveLength(2);
});
