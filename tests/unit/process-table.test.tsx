import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProcessTable } from '@/features/scheduling/components/ProcessTable';
import { useSchedulingStore } from '@/features/scheduling/stores/schedulingStore';
import { getProcessColor } from '@/core/scheduling/types';

describe('ProcessTable (T-16)', () => {
  beforeEach(() => {
    useSchedulingStore.getState().setProcesses([
      { pid: 'P1', arrivalTime: 0, burstTime: 4, color: getProcessColor(0) },
      { pid: 'P2', arrivalTime: 2, burstTime: 3, color: getProcessColor(1) },
    ]);
  });

  it('adds a valid process and rejects duplicate PIDs', async () => {
    const user = userEvent.setup();
    render(<ProcessTable />);

    await user.type(screen.getByLabelText('Process ID'), 'P3');
    await user.clear(screen.getByLabelText('Arrival Time'));
    await user.type(screen.getByLabelText('Arrival Time'), '5');
    await user.clear(screen.getByLabelText('Burst Time'));
    await user.type(screen.getByLabelText('Burst Time'), '6');
    await user.click(screen.getByRole('button', { name: /Add Process/i }));

    expect(screen.getByText('P3')).toBeInTheDocument();

    // Duplicate PID rejected
    await user.type(screen.getByLabelText('Process ID'), 'P3');
    await user.click(screen.getByRole('button', { name: /Add Process/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Duplicate PID/i);
  });

  it('edits and deletes a process while keeping stable color', async () => {
    const user = userEvent.setup();
    render(<ProcessTable />);

    const initialColor = useSchedulingStore.getState().processes[0]?.color;
    await user.click(screen.getByRole('button', { name: 'Edit P1' }));
    const btInput = screen.getByLabelText('Edit Burst Time for P1');
    await user.clear(btInput);
    await user.type(btInput, '9');
    await user.click(screen.getByRole('button', { name: 'Save P1' }));

    expect(useSchedulingStore.getState().processes[0]?.burstTime).toBe(9);
    expect(useSchedulingStore.getState().processes[0]?.color).toBe(initialColor);

    await user.click(screen.getByRole('button', { name: 'Delete P2' }));
    expect(screen.queryByText('P2')).not.toBeInTheDocument();
  });
});
