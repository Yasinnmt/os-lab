import { compareAllAlgorithms } from '@/core/scheduling/engine/compare';
import { ALL_ALGORITHMS, getProcessColor, type ProcessInput } from '@/core/scheduling/types';

function p(pid: string, arrivalTime: number, burstTime: number, idx = 0): ProcessInput {
  return { pid, arrivalTime, burstTime, color: getProcessColor(idx) };
}

describe('Comparison Engine Integration (T-25)', () => {
  it('runs all five algorithms against identical inputs without mutating source data', () => {
    const dataset = [
      p('P1', 0, 8, 0),
      p('P2', 1, 4, 1),
      p('P3', 2, 2, 2),
      p('P4', 3, 5, 3),
    ];
    const snapshot = structuredClone(dataset);

    const entries = compareAllAlgorithms(dataset, {
      quantum: 2,
      contextSwitchOverhead: 1,
    });

    expect(dataset).toEqual(snapshot);
    expect(entries.map((e) => e.algorithm)).toEqual(ALL_ALGORITHMS);

    for (const entry of entries) {
      expect(entry.result.isComplete).toBe(true);
      expect(entry.processMetrics).toHaveLength(4);
      expect(entry.systemMetrics.totalBusyTime).toBe(19);
      expect(entry.systemMetrics.cpuUtilization).toBeGreaterThan(0);
      expect(entry.systemMetrics.cpuUtilization).toBeLessThanOrEqual(100);
    }
  });
});
