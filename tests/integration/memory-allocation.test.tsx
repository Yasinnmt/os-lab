import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/routes';
import {
  generateAllocationCsv,
  generatePageReplacementCsv,
} from '@/core/export/memoryExport';
import { runFirstFit } from '@/core/memory/allocation';
import { runFifo } from '@/core/memory/pageReplacement';

describe('Memory Management — Contiguous Allocation UI & Exports (T-39)', () => {
  it('switches to Contiguous Allocation tab, renders SVG Memory Map, steps, and compares strategies', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/memory']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('tab', { name: /Contiguous Allocation/i }));
    expect(screen.getByText('SVG Contiguous Memory Map')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /Contiguous Memory Map spanning 0 to 256 KB/i })
    ).toBeInTheDocument();
    expect(screen.getByText('4-Strategy Allocation Comparison')).toBeInTheDocument();

    // Switch to Next Fit and verify NextFit pointer renders in SVG
    await user.click(screen.getByRole('radio', { name: /Next Fit/i }));
    expect(screen.getByText(/NextFit @/i)).toBeInTheDocument();

    // Step backward to step 7 (index 6) where P5 fails due to external fragmentation
    await user.click(screen.getByRole('button', { name: 'Previous Allocation Step' }));
    await user.click(screen.getByRole('button', { name: 'Previous Allocation Step' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Allocation of P5/i);
  });

  it('generates accurate CSV exports for both Page Replacement and Contiguous Allocation', () => {
    const pr = runFifo(3, [1, 2, 3, 1, 4]);
    const prCsv = generatePageReplacementCsv(pr);
    expect(prCsv).toContain('# OS Lab — Page Replacement (FIFO)');
    expect(prCsv).toContain('Page Faults,4');
    expect(prCsv).toContain('Frame 0,Frame 1,Frame 2');

    const alloc = runFirstFit(128, [
      { id: '1', type: 'ALLOCATE', pid: 'P1', size: 64 },
      { id: '2', type: 'DEALLOCATE', pid: 'P1' },
    ]);
    const allocCsv = generateAllocationCsv(alloc);
    expect(allocCsv).toContain('# OS Lab — Contiguous Memory Allocation (FIRST_FIT)');
    expect(allocCsv).toContain('Total Memory (KB),128');
    expect(allocCsv).toContain('ALLOCATE P1 (64 KB)');
  });
});
