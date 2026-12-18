import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '@/app/routes';

describe('Application routing and multi-module shell (T-03, T-34)', () => {
  it('renders Dashboard by default with all four OS Lab module launch cards', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'OS Lab Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open CPU Scheduling$/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open Memory Lab/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open Deadlock Lab/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open Sync Lab/i })).toBeInTheDocument();
    expect(screen.getByText('OS Lab v2.0')).toBeInTheDocument();
  });

  it('navigates across all 8 routes via sidebar and adapts header context badges', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const sidebar = screen.getByRole('complementary', { name: 'Primary navigation' });
    const nav = within(sidebar);

    // Three sidebar groups exist
    expect(nav.getByText('Overview')).toBeInTheDocument();
    expect(nav.getByText('OS Labs')).toBeInTheDocument();
    expect(nav.getByText('Explore & Learn')).toBeInTheDocument();

    // 1. CPU Scheduling
    await user.click(nav.getByRole('link', { name: 'CPU Scheduling' }));
    expect(screen.getByRole('heading', { name: 'CPU Scheduling Lab' })).toBeInTheDocument();
    expect(screen.getByText(/Policy:/)).toBeInTheDocument();

    // 2. Memory Management
    await user.click(nav.getByRole('link', { name: 'Memory Management' }));
    expect(screen.getByRole('heading', { name: 'Memory Management Lab' })).toBeInTheDocument();
    expect(screen.getByText(/Module: Memory/i)).toBeInTheDocument();

    // 3. Deadlock
    await user.click(nav.getByRole('link', { name: 'Deadlock' }));
    expect(screen.getByRole('heading', { name: 'Deadlock Lab' })).toBeInTheDocument();
    expect(screen.getByText(/Module: Deadlock/i)).toBeInTheDocument();

    // 4. Synchronization
    await user.click(nav.getByRole('link', { name: 'Synchronization' }));
    expect(screen.getByRole('heading', { name: 'Process Synchronization Lab' })).toBeInTheDocument();
    expect(screen.getByText(/Module: Sync/i)).toBeInTheDocument();

    // 5. Scheduling Comparison
    await user.click(nav.getByRole('link', { name: 'Scheduling Comparison' }));
    expect(screen.getByRole('heading', { name: 'Algorithm Comparison' })).toBeInTheDocument();
    expect(screen.getByText(/Policy:/)).toBeInTheDocument();

    // 6. Learning Scenarios
    await user.click(nav.getByRole('link', { name: 'Learning Scenarios' }));
    expect(screen.getByRole('heading', { name: 'Learning Scenarios' })).toBeInTheDocument();

    // 7. Reference
    await user.click(nav.getByRole('link', { name: 'Reference' }));
    expect(screen.getByRole('heading', { name: 'Algorithm Reference' })).toBeInTheDocument();

    // 8. Dashboard
    await user.click(nav.getByRole('link', { name: 'Dashboard' }));
    expect(screen.getByRole('heading', { name: 'OS Lab Dashboard' })).toBeInTheDocument();
  });

  it('supports mobile drawer navigation across new modules', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    const drawer = screen.getByRole('dialog', { name: 'Mobile navigation' });
    await user.click(within(drawer).getByRole('link', { name: 'Deadlock' }));

    expect(screen.getByRole('heading', { name: 'Deadlock Lab' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Mobile navigation' })).not.toBeInTheDocument();
  });

  it('redirects unknown routes to Dashboard', () => {
    render(
      <MemoryRouter initialEntries={['/non-existent']}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'OS Lab Dashboard' })).toBeInTheDocument();
  });

  it('opens Quick Jump Command Palette and jumps directly to a V2 sub-lab', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Switch live engine preview tabs on Dashboard
    await user.click(screen.getByRole('tab', { name: 'Mem' }));
    expect(screen.getByText(/Belady's Anomaly \(12 refs\)/i)).toBeInTheDocument();

    // Open Command Palette and jump to Dining Philosophers
    await user.click(screen.getByRole('button', { name: /Open quick jump command palette/i }));
    const searchInput = screen.getByRole('textbox', { name: /Search labs and actions/i });
    await user.type(searchInput, 'Dining');
    await user.click(screen.getByRole('button', { name: /Synchronization — Dining Philosophers/i }));

    expect(
      screen.getByRole('heading', { name: 'Process Synchronization Lab' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /Dining Philosophers Circular Table/i })
    ).toBeInTheDocument();
  });
});
