import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { AppLayout } from './AppLayout';

/** Opens the layout in a secondary view; going home waits until `finishLoading` is called. */
async function renderLayout() {
  const home = Promise.withResolvers<void>();
  const rootRoute = createRootRoute({
    component: () => (
      <AppLayout>
        <Outlet />
      </AppLayout>
    ),
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([
      createRoute({
        getParentRoute: () => rootRoute,
        path: '/',
        loader: () => home.promise,
        component: () => <p>Home view</p>,
      }),
      createRoute({
        getParentRoute: () => rootRoute,
        path: '/other',
        component: () => <p>Other view</p>,
      }),
    ]),
    history: createMemoryHistory({ initialEntries: ['/other'] }),
  });

  render(<RouterProvider router={router} />);
  await screen.findByText('Other view');
  return { finishLoading: () => act(async () => home.resolve()) };
}

test('the title navigates to the main view, showing the indicator meanwhile', async () => {
  const { finishLoading } = await renderLayout();
  expect(screen.queryByRole('img', { name: 'Loading' })).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('link', { name: 'Podcaster' }));
  expect(await screen.findByRole('img', { name: 'Loading' })).toBeInTheDocument();

  await finishLoading();
  expect(await screen.findByText('Home view')).toBeInTheDocument();
  await waitFor(() =>
    expect(screen.queryByRole('img', { name: 'Loading' })).not.toBeInTheDocument(),
  );
});
