import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { HomePage } from './HomePage';

test('shows its heading', () => {
  render(<HomePage />);

  expect(screen.getByRole('heading', { name: 'Music podcasts' })).toBeInTheDocument();
});
