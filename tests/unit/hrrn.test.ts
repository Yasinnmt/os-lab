import { runHRRN } from '@/core/scheduling/algorithms/hrrn';
import { getProcessColor, type ProcessInput } from '@/core/scheduling/types';

function p(pid: string, arrivalTime: number, burstTime: number, idx = 0): ProcessInput {
  return { pid, arrivalTime, burstTime, color: getProcessColor(idx) };
}

describe('HRRN Scheduling Algorithm (T-08)', () => {
  it('selects highest response ratio at each scheduling decision (standard textbook example)', () => {
    // Classic Stallings HRRN dataset:
    // A(0,3), B(2,6), C(4,4), D(6,5), E(8,2)
    // t=0: A runs 0..3
    // t=3: only B ready -> B runs 3..9
    // t=9: C(W=5,BT=4 => RR=2.25), D(W=3,BT=5 => RR=1.60), E(W=1,BT=2 => RR=1.50) -> C runs 9..13
    // t=13: D(W=7,BT=5 => RR=2.40), E(W=5,BT=2 => RR=3.50) -> E runs 13..15
    // t=15: D runs 15..20
    const dataset = [
      p('A', 0, 3, 0),
      p('B', 2, 6, 1),
      p('C', 4, 4, 2),
      p('D', 6, 5, 3),
      p('E', 8, 2, 4),
    ];
    const result = runHRRN(dataset);

    expect(result.segments.map((s) => [s.pid, s.startTime, s.endTime])).toEqual([
      ['A', 0, 3],
      ['B', 3, 9],
      ['C', 9, 13],
      ['E', 13, 15],
      ['D', 15, 20],
    ]);
  });

  it('handles exact ratio equality without floating-point drift (e.g. 1/3 vs 2/6)', () => {
    // P1 runs 0..3
    // At t=3: P2(AT=2, BT=3 => W=1, RR=4/3) vs P3(AT=1, BT=6 => W=2, RR=8/6=4/3)
    // Exact tie -> D-01 tie-breaker: earlier Arrival Time => P3 (AT=1) beats P2 (AT=2)
    const dataset = [p('P1', 0, 3, 0), p('P2', 2, 3, 1), p('P3', 1, 6, 2)];
    const result = runHRRN(dataset);

    expect(result.segments.map((s) => s.pid)).toEqual(['P1', 'P3', 'P2']);
  });

  it('handles CPU idle periods and never preempts', () => {
    const dataset = [p('P1', 2, 4, 0), p('P2', 10, 3, 1)];
    const result = runHRRN(dataset);

    expect(result.segments.map((s) => [s.kind, s.pid, s.startTime, s.endTime])).toEqual([
      ['idle', null, 0, 2],
      ['process', 'P1', 2, 6],
      ['idle', null, 6, 10],
      ['process', 'P2', 10, 13],
    ]);
  });
});
