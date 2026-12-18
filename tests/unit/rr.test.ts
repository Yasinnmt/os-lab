import { runRR } from '@/core/scheduling/algorithms/rr';
import { getProcessColor, type ProcessInput } from '@/core/scheduling/types';

function p(pid: string, arrivalTime: number, burstTime: number, idx = 0): ProcessInput {
  return { pid, arrivalTime, burstTime, color: getProcessColor(idx) };
}

describe('Round Robin Scheduling Algorithm (T-10)', () => {
  it('rotates processes in FIFO order with quantum=2', () => {
    const dataset = [p('P1', 0, 5, 0), p('P2', 0, 3, 1), p('P3', 0, 1, 2)];
    const result = runRR(dataset, { quantum: 2 });

    // t=0..2: P1 (rem 3) -> requeue
    // t=2..4: P2 (rem 1) -> requeue
    // t=4..5: P3 (rem 0) -> done
    // t=5..7: P1 (rem 1) -> requeue
    // t=7..8: P2 (rem 0) -> done
    // t=8..9: P1 (rem 0) -> done
    expect(result.segments.map((s) => [s.pid, s.startTime, s.endTime])).toEqual([
      ['P1', 0, 2],
      ['P2', 2, 4],
      ['P3', 4, 5],
      ['P1', 5, 7],
      ['P2', 7, 8],
      ['P1', 8, 9],
    ]);
  });

  it('enqueues new arrivals at quantum boundary BEFORE requeuing preempted process (D-02)', () => {
    // P1(AT=0, BT=5), P2(AT=2, BT=2), quantum=2
    // At t=2: P1 quantum expires (rem=3) AND P2 arrives at t=2
    // Per D-02: P2 enters Ready Queue first, then P1 is pushed behind P2 -> P2 runs next!
    const dataset = [p('P1', 0, 5, 0), p('P2', 2, 2, 1)];
    const result = runRR(dataset, { quantum: 2 });

    expect(result.segments.map((s) => [s.pid, s.startTime, s.endTime])).toEqual([
      ['P1', 0, 2],
      ['P2', 2, 4],
      ['P1', 4, 7],
    ]);
  });

  it('behaves like FCFS when quantum is larger than all burst times', () => {
    const dataset = [p('P1', 0, 3, 0), p('P2', 1, 4, 1), p('P3', 2, 2, 2)];
    const result = runRR(dataset, { quantum: 10 });

    expect(result.segments.map((s) => [s.pid, s.startTime, s.endTime])).toEqual([
      ['P1', 0, 3],
      ['P2', 3, 7],
      ['P3', 7, 9],
    ]);
  });

  it('handles CPU idle periods cleanly', () => {
    const dataset = [p('P1', 2, 3, 0), p('P2', 8, 2, 1)];
    const result = runRR(dataset, { quantum: 2 });

    expect(result.segments.map((s) => [s.kind, s.pid, s.startTime, s.endTime])).toEqual([
      ['idle', null, 0, 2],
      ['process', 'P1', 2, 5],
      ['idle', null, 5, 8],
      ['process', 'P2', 8, 10],
    ]);
  });

  it('rejects invalid quantum values', () => {
    const dataset = [p('P1', 0, 4, 0)];
    expect(() => runRR(dataset, { quantum: 0 })).toThrow(/Quantum/i);
    expect(() => runRR(dataset, { quantum: -1 })).toThrow(/Quantum/i);
    expect(() => runRR(dataset, { quantum: 1.5 })).toThrow(/Quantum/i);
  });
});
