import { runFCFS } from '@/core/scheduling/algorithms/fcfs';
import { getProcessColor, type ProcessInput } from '@/core/scheduling/types';

function p(pid: string, arrivalTime: number, burstTime: number, idx = 0): ProcessInput {
  return { pid, arrivalTime, burstTime, color: getProcessColor(idx) };
}

describe('FCFS Scheduling Algorithm (T-06)', () => {
  it('executes processes in arrival order (standard example)', () => {
    const dataset = [p('P1', 0, 4, 0), p('P2', 1, 3, 1), p('P3', 2, 1, 2)];
    const result = runFCFS(dataset);

    expect(result.isComplete).toBe(true);
    expect(result.totalDuration).toBe(8);
    expect(result.segments.map((s) => [s.pid, s.startTime, s.endTime])).toEqual([
      ['P1', 0, 4],
      ['P2', 4, 7],
      ['P3', 7, 8],
    ]);

    const ctByPid = Object.fromEntries(
      result.finalProcesses.map((fp) => [fp.pid, fp.completionTime])
    );
    expect(ctByPid).toEqual({ P1: 4, P2: 7, P3: 8 });
  });

  it('handles simultaneous arrivals using deterministic PID tie-breaking (D-01)', () => {
    const dataset = [p('P3', 0, 2, 2), p('P1', 0, 5, 0), p('P2', 0, 3, 1)];
    const result = runFCFS(dataset);

    expect(result.segments.map((s) => [s.pid, s.startTime, s.endTime])).toEqual([
      ['P1', 0, 5],
      ['P2', 5, 8],
      ['P3', 8, 10],
    ]);
  });

  it('handles CPU idle periods both at t=0 and between processes', () => {
    const dataset = [p('P1', 2, 3, 0), p('P2', 8, 2, 1)];
    const result = runFCFS(dataset);

    expect(result.segments.map((s) => [s.kind, s.pid, s.startTime, s.endTime])).toEqual([
      ['idle', null, 0, 2],
      ['process', 'P1', 2, 5],
      ['idle', null, 5, 8],
      ['process', 'P2', 8, 10],
    ]);
    expect(result.totalDuration).toBe(10);
  });

  it('never preempts a running process even when a shorter process arrives', () => {
    const dataset = [p('P1', 0, 10, 0), p('P2', 1, 1, 1)];
    const result = runFCFS(dataset);

    expect(result.segments.map((s) => [s.pid, s.startTime, s.endTime])).toEqual([
      ['P1', 0, 10],
      ['P2', 10, 11],
    ]);
  });

  it('does not mutate input dataset', () => {
    const dataset = [p('P2', 3, 2, 1), p('P1', 0, 4, 0)];
    const snapshot = structuredClone(dataset);
    runFCFS(dataset);
    expect(dataset).toEqual(snapshot);
  });
});
