import {
  buildCandidateEvaluations,
  calculateResponseRatio,
  compareByArrivalThenPid,
  executeSchedulingPolicy,
  type MutableProcessState,
  type SchedulingPolicy,
} from '@/core/scheduling/engine/kernel';
import type {
  ProcessInput,
  SchedulingConfig,
  SimulationResult,
} from '@/core/scheduling/types';

function sortHRRN(
  readyQueue: readonly string[],
  processMap: ReadonlyMap<string, MutableProcessState>,
  time: number
): string[] {
  return [...readyQueue].sort((a, b) => {
    const pa = processMap.get(a)!;
    const pb = processMap.get(b)!;
    const wa = Math.max(0, time - pa.arrivalTime);
    const wb = Math.max(0, time - pb.arrivalTime);

    // Exact comparison of (wa + ba)/ba vs (wb + bb)/bb <=> wa/ba vs wb/bb <=> wa*bb vs wb*ba
    // Descending order (highest response ratio first)
    const lhs = wa * pb.burstTime;
    const rhs = wb * pa.burstTime;
    if (lhs !== rhs) {
      return rhs - lhs;
    }
    return compareByArrivalThenPid(pa, pb);
  });
}

export const hrrnPolicy: SchedulingPolicy = {
  id: 'HRRN',
  isPreemptive: false,
  orderReadyQueue(readyQueue, processMap, time) {
    return sortHRRN(readyQueue, processMap, time);
  },
  selectNext(readyQueue, processMap, time) {
    const ordered = sortHRRN(readyQueue, processMap, time);
    const selectedPid = ordered[0]!;
    const selected = processMap.get(selectedPid)!;
    const waitingTime = Math.max(0, time - selected.arrivalTime);
    const ratio = calculateResponseRatio(waitingTime, selected.burstTime);
    const candidates = buildCandidateEvaluations(ordered, processMap, time, true);

    const ratioSummary = candidates
      .map((c) => `${c.pid}: ${(c.responseRatio ?? 1).toFixed(2)}`)
      .join(', ');

    return {
      selectedPid,
      explanation: {
        time,
        algorithm: 'HRRN',
        selectedPid,
        summary: `Selected ${selectedPid} with highest response ratio (${ratio.toFixed(2)} = (${waitingTime} + ${selected.burstTime}) / ${selected.burstTime}). Ready ratios: ${ratioSummary}.`,
        candidates,
      },
    };
  },
};

export function runHRRN(
  processes: readonly ProcessInput[],
  config?: Partial<Omit<SchedulingConfig, 'algorithm'>>
): SimulationResult {
  return executeSchedulingPolicy(processes, hrrnPolicy, config);
}
