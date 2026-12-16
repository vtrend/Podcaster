import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { HomePage } from './HomePage';

test('shows the application title', () => {
  render(<HomePage />);

  expect(screen.getByRole('heading', { name: 'Podcaster' })).toBeInTheDocument();
});
