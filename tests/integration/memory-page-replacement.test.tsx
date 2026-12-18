import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/routes';

describe('Memory Management — Page Replacement UI (T-38)', () => {
  it('renders Page Replacement workspace, steps forward/backward, and switches to Clock & LFU', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/memory']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Memory Management Lab' })).toBeInTheDocument();
    expect(screen.getByText('Frame Table Execution')).toBeInTheDocument();
    expect(screen.getByText('5-Algorithm Page Replacement Comparison')).toBeInTheDocument();

    // Start step-by-step from step 1
    await user.click(screen.getByRole('button', { name: /Step-by-Step/i }));
    expect(screen.getByText(/Step 1 \/ 20/)).toBeInTheDocument();

    // Step forward twice, then back once
    await user.click(screen.getByRole('button', { name: 'Next Step' }));
    await user.click(screen.getByRole('button', { name: 'Next Step' }));
    expect(screen.getByText(/Step 3 \/ 20/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Previous Step' }));
    expect(screen.getByText(/Step 2 \/ 20/)).toBeInTheDocument();

    // Switch to Clock and verify R-bits & Clock Hand badge render
    await user.click(screen.getByRole('radio', { name: /Clock/i }));
    expect(screen.getByText(/Clock Hand → Frame/i)).toBeInTheDocument();
    expect(screen.getAllByText(/R=[01]/).length).toBeGreaterThan(0);

    // Switch to LFU and verify frequency badges render
    await user.click(screen.getByRole('radio', { name: /LFU/i }));
    expect(screen.getAllByText(/f=\d+/).length).toBeGreaterThan(0);
  });

  it('loads Belady’s Anomaly preset and displays the anomaly callout banner', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/memory']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /Load Classic Belady Sequence/i }));
    expect(screen.getByText(/Belady's Anomaly observed in FIFO!/i)).toBeInTheDocument();
    expect(screen.getByText(/3 → 4 frames \(9 → 10 faults\)/i)).toBeInTheDocument();
  });
});
