import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/routes';
import { validateBankersState } from '@/core/deadlock/bankers';
import { validateRagGraph } from '@/core/deadlock/rag';
import {
  validateContiguousAllocationInput,
  validatePageReplacementInput,
} from '@/core/memory/validation';
import { V2_PRESET_SCENARIOS } from '@/data/presets/v2Scenarios';

describe('Unified Learning Scenarios & Reference Hub (T-48)', () => {
  it('validates every V2 preset dataset cleanly', () => {
    expect(V2_PRESET_SCENARIOS.length).toBeGreaterThanOrEqual(13);

    for (const s of V2_PRESET_SCENARIOS) {
      if (s.module === 'memory' && s.subTab === 'page-replacement') {
        expect(
          validatePageReplacementInput({
            algorithm: s.algorithm,
            frameCount: s.frameCount,
            referenceString: s.referenceString,
          }).valid
        ).toBe(true);
      } else if (s.module === 'memory' && s.subTab === 'allocation') {
        expect(
          validateContiguousAllocationInput({
            algorithm: s.algorithm,
            totalMemory: s.totalMemory,
            operations: s.operations,
          }).valid
        ).toBe(true);
      } else if (s.module === 'deadlock' && s.subTab === 'bankers') {
        expect(validateBankersState(s.state).valid).toBe(true);
      } else if (s.module === 'deadlock' && s.subTab === 'rag') {
        expect(validateRagGraph(s.graph).valid).toBe(true);
      }
    }
  });

  it('filters scenarios by module and loads a Deadlock scenario directly into /deadlock', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/scenarios']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('tab', { name: 'Deadlock' }));
    expect(screen.getByText('Multi-Instance Safe Cycle')).toBeInTheDocument();
    expect(screen.queryByText('Convoy Effect')).not.toBeInTheDocument();

    const loadButtons = screen.getAllByRole('button', { name: /Load Scenario/i });
    await user.click(loadButtons[2]!); // Multi-Instance Safe Cycle
    expect(screen.getByRole('heading', { name: 'Deadlock Lab' })).toBeInTheDocument();
    expect(screen.getByText('Cycle Without Deadlock (Safe Cycle)')).toBeInTheDocument();
  });

  it('filters Reference guides across all 4 modules', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/reference']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('tab', { name: 'Memory Management' }));
    expect(screen.getByText('Core Page Replacement Policies')).toBeInTheDocument();
    expect(screen.queryByText(/First Come First Served/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Synchronization' }));
    expect(screen.getByText('Critical Section & FIFO Wait Queues')).toBeInTheDocument();
  });
});
