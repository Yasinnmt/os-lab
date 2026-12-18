import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/routes';
import { detectRagDeadlock } from '@/core/deadlock/rag';
import { generateRagCsv } from '@/core/export/deadlockExport';
import { CLASSIC_SINGLE_INSTANCE_RAG } from '@/features/deadlock/stores/deadlockStore';

describe('Deadlock Lab — RAG SVG Builder & 4 Coffman Conditions UI (T-43)', () => {
  it('switches to RAG tab, detects deadlock, and switches to Multi-Instance Safe Cycle', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/deadlock']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('tab', { name: /RAG & Detection/i }));
    expect(screen.getByRole('img', { name: 'Resource Allocation Graph' })).toBeInTheDocument();
    expect(screen.getByText('Deadlock Detected')).toBeInTheDocument();

    // Load Multi-Instance Safe Cycle preset
    await user.click(screen.getByRole('button', { name: /Multi-Instance Safe Cycle/i }));
    expect(screen.getByText('Cycle Without Deadlock (Safe Cycle)')).toBeInTheDocument();
  });

  it('switches to 4 Coffman Conditions tab and transitions from Deadlock to Deadlock-Free on toggle', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/deadlock']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('tab', { name: /4 Coffman Conditions/i }));
    expect(screen.getByText(/Deadlock Occurs — All 4 Coffman Conditions Hold/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Break Circular Wait/i }));
    expect(screen.getByText(/Deadlock-Free — Necessary Condition Broken/i)).toBeInTheDocument();
  });

  it('generates accurate RAG CSV export', () => {
    const detection = detectRagDeadlock(CLASSIC_SINGLE_INSTANCE_RAG);
    const csv = generateRagCsv(CLASSIC_SINGLE_INSTANCE_RAG, detection);
    expect(csv).toContain('RAG Deadlock Detection');
    expect(csv).toContain('Status,DEADLOCK');
  });
});
