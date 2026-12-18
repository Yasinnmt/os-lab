import { runSRTF } from '@/core/scheduling/algorithms/srtf';
import { getProcessColor, type ProcessInput } from '@/core/scheduling/types';

function p(pid: string, arrivalTime: number, burstTime: number, idx = 0): ProcessInput {
  return { pid, arrivalTime, burstTime, color: getProcessColor(idx) };
}

describe('SRTF Scheduling Algorithm (T-09)', () => {
  it('preempts running process when a shorter process arrives (standard textbook example)', () => {
    // Classic Silberschatz SRTF dataset:
    // P1(0,8), P2(1,4), P3(2,9), P4(3,5)
    // t=0..1: P1 (rem=7)
    // t=1: P2 arrives (rem=4 < 7) -> preempts P1; P2 runs 1..5 (completes)
    // t=5: ready = P4(5), P1(7), P3(9) -> P4 runs 5..10 (completes)
    // t=10: ready = P1(7), P3(9) -> P1 runs 10..17 (completes)
    // t=17: P3 runs 17..26 (completes)
    const dataset = [
      p('P1', 0, 8, 0),
      p('P2', 1, 4, 1),
      p('P3', 2, 9, 2),
      p('P4', 3, 5, 3),
    ];
    const result = runSRTF(dataset);

    expect(result.segments.map((s) => [s.pid, s.startTime, s.endTime])).toEqual([
      ['P1', 0, 1],
      ['P2', 1, 5],
      ['P4', 5, 10],
      ['P1', 10, 17],
      ['P3', 17, 26],
    ]);

    const ctByPid = Object.fromEntries(
      result.finalProcesses.map((fp) => [fp.pid, fp.completionTime])
    );
    expect(ctByPid).toEqual({ P1: 17, P2: 5, P3: 26, P4: 10 });
  });

  it('preserves currently running process on equal remaining time (D-01)', () => {
    // P1(0, 5) runs 0..2 -> rem=3; P2(2, 3) arrives with rem=3 == P1's rem=3
    // Must NOT preempt P1
    const dataset = [p('P1', 0, 5, 0), p('P2', 2, 3, 1)];
    const result = runSRTF(dataset);

    expect(result.segments.map((s) => [s.pid, s.startTime, s.endTime])).toEqual([
      ['P1', 0, 5],
      ['P2', 5, 8],
    ]);
  });

  it('handles multiple preemptions and verifies total executed duration equals burst time', () => {
    const dataset = [
      p('P1', 0, 10, 0),
      p('P2', 1, 5, 1),
      p('P3', 2, 2, 2),
    ];
    const result = runSRTF(dataset);

    // P1: 0..1 (rem 9), P2: 1..2 (rem 4), P3: 2..4 (done), P2: 4..8 (done), P1: 8..17 (done)
    expect(result.segments.map((s) => [s.pid, s.startTime, s.endTime])).toEqual([
      ['P1', 0, 1],
      ['P2', 1, 2],
      ['P3', 2, 4],
      ['P2', 4, 8],
      ['P1', 8, 17],
    ]);

    for (const proc of dataset) {
      const executed = result.segments
        .filter((s) => s.pid === proc.pid)
        .reduce((acc, s) => acc + s.duration, 0);
      expect(executed).toBe(proc.burstTime);
    }
  });

  it('handles CPU idle periods', () => {
    const dataset = [p('P1', 2, 4, 0), p('P2', 10, 3, 1)];
    const result = runSRTF(dataset);

    expect(result.segments.map((s) => [s.kind, s.pid, s.startTime, s.endTime])).toEqual([
      ['idle', null, 0, 2],
      ['process', 'P1', 2, 6],
      ['idle', null, 6, 10],
      ['process', 'P2', 10, 13],
    ]);
  });
});
