import {
  canStepBackward,
  canStepForward,
  getInitialStepIndex,
  getLastStepIndex,
  getNextStepIndex,
  getPreviousStepIndex,
  getSnapshotAt,
  runSimulation,
} from '@/core/scheduling/engine';
import {
  ALL_ALGORITHMS,
  getProcessColor,
  type ProcessInput,
} from '@/core/scheduling/types';

function p(pid: string, arrivalTime: number, burstTime: number, idx = 0): ProcessInput {
  return { pid, arrivalTime, burstTime, color: getProcessColor(idx) };
}

describe('Shared Simulation Engine (T-11)', () => {
  const dataset = [
    p('P1', 0, 6, 0),
    p('P2', 1, 3, 1),
    p('P3', 2, 8, 2),
    p('P4', 3, 2, 3),
  ];

  it.each(ALL_ALGORITHMS)(
    'produces valid, deterministic, complete results for %s',
    (algorithm) => {
      const config = { algorithm, quantum: 2, contextSwitchOverhead: 0 };
      const snapshotInput = structuredClone(dataset);

      const res1 = runSimulation(dataset, config);
      const res2 = runSimulation(dataset, config);

      // Deterministic
      expect(res1).toEqual(res2);
      // Input immutability
      expect(dataset).toEqual(snapshotInput);
      // Complete
      expect(res1.isComplete).toBe(true);
      expect(res1.finalProcesses.every((fp) => fp.state === 'completed')).toBe(true);
      expect(res1.finalProcesses.every((fp) => fp.remainingTime === 0)).toBe(true);

      // Chronologically valid segments with no gaps or overlaps
      for (let i = 0; i < res1.segments.length; i += 1) {
        const seg = res1.segments[i]!;
        expect(seg.endTime).toBeGreaterThan(seg.startTime);
        expect(seg.duration).toBe(seg.endTime - seg.startTime);
        if (i > 0) {
          expect(seg.startTime).toBe(res1.segments[i - 1]!.endTime);
        }
      }

      // Every process executes for its exact burst time
      for (const proc of dataset) {
        const execTotal = res1.segments
          .filter((s) => s.kind === 'process' && s.pid === proc.pid)
          .reduce((sum, s) => sum + s.duration, 0);
        expect(execTotal).toBe(proc.burstTime);
      }
    }
  );
});

describe('Event History & Step-by-Step Navigation (T-12)', () => {
  const dataset = [p('P1', 0, 5, 0), p('P2', 1, 2, 1), p('P3', 3, 1, 2)];

  it('supports forward, backward, and reset navigation with exact state restoration', () => {
    const result = runSimulation(dataset, {
      algorithm: 'SRTF',
      quantum: 2,
      contextSwitchOverhead: 0,
    });

    const initialIdx = getInitialStepIndex();
    const lastIdx = getLastStepIndex(result);
    expect(initialIdx).toBe(0);
    expect(lastIdx).toBeGreaterThan(2);
    expect(canStepBackward(initialIdx)).toBe(false);
    expect(canStepForward(result, initialIdx)).toBe(true);

    // Capture every snapshot walking forward
    const visitedForward = [];
    let idx = initialIdx;
    visitedForward.push(structuredClone(getSnapshotAt(result, idx)));
    while (canStepForward(result, idx)) {
      idx = getNextStepIndex(result, idx);
      visitedForward.push(structuredClone(getSnapshotAt(result, idx)));
    }
    expect(idx).toBe(lastIdx);
    expect(getSnapshotAt(result, lastIdx).isComplete).toBe(true);
    expect(canStepForward(result, lastIdx)).toBe(false);

    // Walk backward and verify exact restoration of every state
    for (let i = lastIdx - 1; i >= 0; i -= 1) {
      idx = getPreviousStepIndex(result, idx);
      expect(idx).toBe(i);
      expect(getSnapshotAt(result, idx)).toEqual(visitedForward[i]);
    }
    expect(idx).toBe(0);
    expect(getSnapshotAt(result, 0).segments).toEqual([]);
  });
});

describe('Context Switch Overhead (T-13)', () => {
  it('adds no switching overhead on initial dispatch (D-03) and applies overhead on process-to-process switches', () => {
    const dataset = [p('P1', 0, 4, 0), p('P2', 0, 3, 1)];
    const result = runSimulation(dataset, {
      algorithm: 'FCFS',
      quantum: 2,
      contextSwitchOverhead: 1,
    });

    // t=0..4: P1 (no initial CS)
    // t=4..5: CS (P1 -> P2)
    // t=5..8: P2
    expect(result.segments.map((s) => [s.kind, s.pid, s.startTime, s.endTime])).toEqual([
      ['process', 'P1', 0, 4],
      ['context-switch', null, 4, 5],
      ['process', 'P2', 5, 8],
    ]);
    expect(result.contextSwitchCount).toBe(1);
    expect(result.totalDuration).toBe(8);
  });

  it('does not apply context switch overhead when transitioning through Idle (D-04)', () => {
    const dataset = [p('P1', 0, 3, 0), p('P2', 6, 2, 1)];
    const result = runSimulation(dataset, {
      algorithm: 'FCFS',
      quantum: 2,
      contextSwitchOverhead: 2,
    });

    expect(result.segments.map((s) => [s.kind, s.pid, s.startTime, s.endTime])).toEqual([
      ['process', 'P1', 0, 3],
      ['idle', null, 3, 6],
      ['process', 'P2', 6, 8],
    ]);
    expect(result.contextSwitchCount).toBe(0);
  });

  it('commits selected next process during context switch without mid-switch re-selection (D-05)', () => {
    // P1(0, 2), P2(0, 5), P3(3, 1), SPN with CS=2
    // t=0..2: P1 runs
    // t=2: only P2 is ready -> switch P1->P2 begins [2, 4]
    // t=3: P3 arrives during switch, enters Ready Queue, but P2 still executes at t=4 (D-05)
    // t=4..9: P2 runs
    // t=9..11: CS P2->P3
    // t=11..12: P3 runs
    const dataset = [p('P1', 0, 2, 0), p('P2', 0, 5, 1), p('P3', 3, 1, 2)];
    const result = runSimulation(dataset, {
      algorithm: 'SPN',
      quantum: 2,
      contextSwitchOverhead: 2,
    });

    expect(result.segments.map((s) => [s.kind, s.pid, s.startTime, s.endTime])).toEqual([
      ['process', 'P1', 0, 2],
      ['context-switch', null, 2, 4],
      ['process', 'P2', 4, 9],
      ['context-switch', null, 9, 11],
      ['process', 'P3', 11, 12],
    ]);
    expect(result.contextSwitchCount).toBe(2);
  });

  it('does not charge context switch when RR requeues and immediately re-selects the same process', () => {
    const dataset = [p('P1', 0, 5, 0)];
    const result = runSimulation(dataset, {
      algorithm: 'RR',
      quantum: 2,
      contextSwitchOverhead: 1,
    });

    expect(result.contextSwitchCount).toBe(0);
    expect(result.segments.every((s) => s.kind === 'process')).toBe(true);
    expect(result.totalDuration).toBe(5);
  });
});
