import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getSnapshotAt, runSimulation } from '@/core/scheduling/engine';
import { getProcessColor } from '@/core/scheduling/types';
import { EventLog } from '@/features/scheduling/components/EventLog';
import { GanttChart } from '@/features/scheduling/components/GanttChart';
import { ReadyQueueBoard } from '@/features/scheduling/components/ReadyQueueBoard';

describe('Core Visualizations (T-19, T-20, T-21)', () => {
  const dataset = [
    { pid: 'P1', arrivalTime: 0, burstTime: 4, color: getProcessColor(0) },
    { pid: 'P2', arrivalTime: 1, burstTime: 2, color: getProcessColor(1) },
  ];

  const result = runSimulation(dataset, {
    algorithm: 'SRTF',
    quantum: 2,
    contextSwitchOverhead: 0,
  });

  it('renders GanttChart segments and inspects details on click (T-19)', async () => {
    const user = userEvent.setup();
    render(
      <GanttChart
        segments={result.segments}
        totalDuration={result.totalDuration}
      />
    );

    const chart = screen.getByRole('img', { name: /CPU Scheduling Gantt Chart/i });
    expect(chart).toBeInTheDocument();

    const p2Segment = screen.getByRole('button', { name: /P2 from t=1 to t=3/i });
    await user.click(p2Segment);
    expect(screen.getByText('[1, 3]')).toBeInTheDocument();
  });

  it('renders ReadyQueueBoard synchronized with simulation snapshot (T-20)', () => {
    const midSnapshot = getSnapshotAt(result, 2);
    render(<ReadyQueueBoard snapshot={midSnapshot} />);

    expect(screen.getByText('CPU & Ready Queue')).toBeInTheDocument();
    expect(screen.getByText('Process State Board')).toBeInTheDocument();
    expect(screen.getByText(`t = ${midSnapshot.time}`)).toBeInTheDocument();
  });

  it('renders chronological EventLog entries (T-21)', () => {
    render(<EventLog events={result.events} />);
    expect(screen.getByText('Simulation Event Log')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').length).toBe(result.events.length);
  });
});
