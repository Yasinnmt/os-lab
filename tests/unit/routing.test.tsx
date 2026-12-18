import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '@/app/routes';

describe('Application routing and shell', () => {
  it('renders Dashboard by default', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'OS Lab Dashboard' })).toBeInTheDocument();
  });

  it('navigates between all five application pages', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('link', { name: 'CPU Scheduling' }));
    expect(screen.getByRole('heading', { name: 'CPU Scheduling Lab' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Algorithm Comparison' }));
    expect(screen.getByRole('heading', { name: 'Algorithm Comparison' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Learning Scenarios' }));
    expect(screen.getByRole('heading', { name: 'Learning Scenarios' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Algorithm Reference' }));
    expect(screen.getByRole('heading', { name: 'Algorithm Reference' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Dashboard' }));
    expect(screen.getByRole('heading', { name: 'OS Lab Dashboard' })).toBeInTheDocument();
  });

  it('redirects unknown routes to Dashboard', () => {
    render(
      <MemoryRouter initialEntries={['/non-existent']}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'OS Lab Dashboard' })).toBeInTheDocument();
  });
});
