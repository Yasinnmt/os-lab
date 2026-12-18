import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/routes';
import { runBankersSafety } from '@/core/deadlock/bankers';
import { generateBankersCsv } from '@/core/export/deadlockExport';
import { CLASSIC_SILBERSCHATZ_BANKERS } from '@/features/deadlock/stores/deadlockStore';

describe("Deadlock Lab — Banker's Algorithm UI (T-42)", () => {
  it('renders Banker matrices, steps through Safety Algorithm, and evaluates Granted Resource Request', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/deadlock']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Deadlock Lab' })).toBeInTheDocument();
    expect(screen.getByText('SAFE STATE')).toBeInTheDocument();
    expect(screen.getByText(/Module: Deadlock · Safe/i)).toBeInTheDocument();

    // Start step-by-step and advance
    await user.click(screen.getByRole('button', { name: /Start Step-by-Step/i }));
    expect(screen.getByText(/Step 1 \//)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next Safety Step' }));
    expect(screen.getByText(/Step 2 \//)).toBeInTheDocument();

    // Evaluate default P1 request (1, 0, 2) -> GRANTED
    await user.click(screen.getByRole('button', { name: /Evaluate Request/i }));
    expect(screen.getByText(/Verdict: GRANTED/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Apply Granted Request/i })).toBeInTheDocument();
  });

  it('generates accurate Banker CSV export', () => {
    const safety = runBankersSafety(CLASSIC_SILBERSCHATZ_BANKERS);
    const csv = generateBankersCsv(CLASSIC_SILBERSCHATZ_BANKERS, safety);
    expect(csv).toContain("Banker's Algorithm Safety Analysis");
    expect(csv).toContain('Verdict,SAFE');
    expect(csv).toContain('P1 -> P3 -> P0 -> P2 -> P4');
  });
});
