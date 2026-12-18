import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getProcessColor } from '@/core/scheduling/types';
import { SchedulingLabPage } from '@/features/scheduling/pages/SchedulingLabPage';
import { useSchedulingStore } from '@/features/scheduling/stores/schedulingStore';

describe('Scheduling Lab Full & Step-by-Step Experience (T-22, T-23, T-24)', () => {
  beforeEach(() => {
    const store = useSchedulingStore.getState();
    store.setProcesses([
      { pid: 'P1', arrivalTime: 0, burstTime: 4, color: getProcessColor(0) },
      { pid: 'P2', arrivalTime: 1, burstTime: 2, color: getProcessColor(1) },
    ]);
    store.setAlgorithm('FCFS');
    store.setQuantum(2);
    store.setContextSwitchOverhead(0);
  });

  it('runs a full simulation and renders Gantt Chart, Event Log, and Metrics (T-22, T-23)', async () => {
    const user = userEvent.setup();
    render(<SchedulingLabPage />);

    await user.click(screen.getByRole('button', { name: /Run Full Simulation/i }));

    expect(
      screen.getByRole('img', { name: /CPU Scheduling Gantt Chart/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Process Performance Metrics')).toBeInTheDocument();
    expect(screen.getByText('Simulation Event Log')).toBeInTheDocument();
  });

  it('supports Step-by-Step forward, backward, and reset navigation with SRTF (T-24)', async () => {
    const user = userEvent.setup();
    render(<SchedulingLabPage />);

    await user.click(screen.getByRole('radio', { name: /SRTF/i }));
    await user.click(screen.getByRole('button', { name: /Step-by-Step/i }));

    const prevBtn = screen.getByRole('button', { name: 'Previous Step' });
    const nextBtn = screen.getByRole('button', { name: 'Next Step' });
    const resetBtn = screen.getByRole('button', { name: /Reset/i });

    expect(prevBtn).toBeDisabled();
    expect(nextBtn).not.toBeDisabled();

    // Advance two steps
    await user.click(nextBtn);
    await user.click(nextBtn);
    expect(prevBtn).not.toBeDisabled();
    expect(screen.getByText(/Step 2 \/ /i)).toBeInTheDocument();

    // Move backward
    await user.click(prevBtn);
    expect(screen.getByText(/Step 1 \/ /i)).toBeInTheDocument();

    // Reset back to Step 0
    await user.click(resetBtn);
    expect(screen.getByText(/Step 0 \/ /i)).toBeInTheDocument();
    expect(prevBtn).toBeDisabled();
  });

  it('shows RR Time Quantum input only when RR is selected and rejects invalid quantum (T-22)', async () => {
    const user = userEvent.setup();
    render(<SchedulingLabPage />);

    expect(screen.queryByLabelText('Time Quantum')).not.toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: /^RR/i }));
    const qInput = screen.getByLabelText('Time Quantum');
    expect(qInput).toBeInTheDocument();

    await user.clear(qInput);
    await user.type(qInput, '0');
    await user.click(screen.getByRole('button', { name: /Run Full Simulation/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Quantum/i);
  });
});
