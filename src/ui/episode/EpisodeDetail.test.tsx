import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { buildEpisode } from '../../../tests/builders/podcast';
import { EpisodeDetail } from './EpisodeDetail';

test('shows the title and the description with its HTML interpreted', () => {
  render(
    <EpisodeDetail
      episode={buildEpisode({
        description: '<p>By <a href="https://example.com">Wilco</a></p><script>alert(1)</script>',
      })}
    />,
  );

  expect(screen.getByRole('heading', { name: 'Wilco - Magnetized' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Wilco' })).toHaveAttribute(
    'href',
    'https://example.com',
  );
  expect(screen.queryByText(/alert/)).not.toBeInTheDocument();
});

test('plays the audio of the episode with the native player', () => {
  render(<EpisodeDetail episode={buildEpisode()} />);

  const player = screen.getByLabelText('Wilco - Magnetized');
  expect(player).toBeInstanceOf(HTMLAudioElement);
  expect(player).toHaveAttribute('src', 'https://example.com/magnetized.mp3');
  expect(player).toHaveAttribute('controls');
});

test('says when the episode has no audio', () => {
  render(<EpisodeDetail episode={buildEpisode({ audioUrl: null })} />);

  expect(screen.getByText('This episode has no audio available.')).toBeInTheDocument();
});
