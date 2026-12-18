import { runSPN } from '@/core/scheduling/algorithms/spn';
import { getProcessColor, type ProcessInput } from '@/core/scheduling/types';

function p(pid: string, arrivalTime: number, burstTime: number, idx = 0): ProcessInput {
  return { pid, arrivalTime, burstTime, color: getProcessColor(idx) };
}

describe('SPN Scheduling Algorithm (T-07)', () => {
  it('selects shortest available burst time (standard example)', () => {
    const dataset = [
      p('P1', 0, 7, 0),
      p('P2', 2, 4, 1),
      p('P3', 4, 1, 2),
      p('P4', 5, 4, 3),
    ];
    const result = runSPN(dataset);

    // P1 runs 0..7 (only one available at t=0, non-preemptive)
    // At t=7, P2(4), P3(1), P4(4) are ready -> P3(1) runs 7..8
    // At t=8, P2(4, AT=2) and P4(4, AT=5) tie on BT -> P2 wins by earlier AT -> 8..12
    // Then P4 runs 12..16
    expect(result.segments.map((s) => [s.pid, s.startTime, s.endTime])).toEqual([
      ['P1', 0, 7],
      ['P3', 7, 8],
      ['P2', 8, 12],
      ['P4', 12, 16],
    ]);
  });

  it('breaks equal burst time ties by earlier arrival time then PID (D-01)', () => {
    const dataset = [p('P2', 0, 3, 1), p('P1', 0, 3, 0), p('P3', 1, 3, 2)];
    const result = runSPN(dataset);

    expect(result.segments.map((s) => s.pid)).toEqual(['P1', 'P2', 'P3']);
  });

  it('handles CPU idle periods properly', () => {
    const dataset = [p('P1', 3, 2, 0), p('P2', 10, 5, 1), p('P3', 10, 2, 2)];
    const result = runSPN(dataset);

    expect(result.segments.map((s) => [s.kind, s.pid, s.startTime, s.endTime])).toEqual([
      ['idle', null, 0, 3],
      ['process', 'P1', 3, 5],
      ['idle', null, 5, 10],
      ['process', 'P3', 10, 12],
      ['process', 'P2', 12, 17],
    ]);
  });

  it('never preempts a running process when a shorter process arrives', () => {
    const dataset = [p('P1', 0, 6, 0), p('P2', 1, 1, 1)];
    const result = runSPN(dataset);

    expect(result.segments.map((s) => [s.pid, s.startTime, s.endTime])).toEqual([
      ['P1', 0, 6],
      ['P2', 6, 7],
    ]);
  });
});
