import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/routes';
import { generateSyncTraceCsv } from '@/core/export/syncExport';
import { stepNextDeterministic } from '@/core/synchronization/engine';
import { createRaceConditionState } from '@/core/synchronization/problems';

describe('Process Synchronization Lab — Dual Controls & Thread View (T-46)', () => {
  it('supports mixing manual thread stepping and auto stepping with Previous Step undo', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/synchronization']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Process Synchronization Lab' })).toBeInTheDocument();

    // Manual step T1, then auto Next Step
    await user.click(screen.getByRole('button', { name: /Step T1/i }));
    expect(screen.getByText('Step 1')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next Step' }));
    expect(screen.getByText('Step 2')).toBeInTheDocument();

    // Undo back to step 1
    await user.click(screen.getByRole('button', { name: 'Previous Step' }));
    expect(screen.getByText('Step 1')).toBeInTheDocument();
  });

  it('disables blocked thread stepper when mutex is held by another thread', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/synchronization']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /ON \(Mutex Safe\)/i }));
    await user.click(screen.getByRole('button', { name: /Step T1/i })); // T1 acquires mutex
    await user.click(screen.getByRole('button', { name: /Step T2/i })); // T2 blocks on mutex

    const t2Button = screen.getByRole('button', { name: /Step T2/i });
    expect(t2Button).toBeDisabled();
    expect(screen.getByText(/Blocked on: mutex/i)).toBeInTheDocument();
  });

  it('renders dedicated SVG diagrams for Producer-Consumer, Readers-Writers, and Dining Philosophers (T-47)', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/synchronization']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('tab', { name: 'Producer-Consumer' }));
    expect(
      screen.getByRole('img', { name: /Producer-Consumer Circular Buffer/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Readers-Writers' }));
    expect(screen.getByText('Shared Document Access State')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Dining Philosophers' }));
    expect(
      screen.getByRole('img', { name: /Dining Philosophers Circular Table/i })
    ).toBeInTheDocument();
  });

  it('generates accurate Sync Event Trace CSV export (T-47)', () => {
    let state = createRaceConditionState({ useMutex: false });
    state = stepNextDeterministic(state);
    const csv = generateSyncTraceCsv(state);
    expect(csv).toContain('# OS Lab — Process Synchronization (RACE_CONDITION)');
    expect(csv).toContain('Step,Thread,Mode,Instruction,Detail');
  });
});
