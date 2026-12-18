import {
  buildCandidateEvaluations,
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

function sortSPN(
  readyQueue: readonly string[],
  processMap: ReadonlyMap<string, MutableProcessState>
): string[] {
  return [...readyQueue].sort((a, b) => {
    const pa = processMap.get(a)!;
    const pb = processMap.get(b)!;
    if (pa.burstTime !== pb.burstTime) {
      return pa.burstTime - pb.burstTime;
    }
    return compareByArrivalThenPid(pa, pb);
  });
}

export const spnPolicy: SchedulingPolicy = {
  id: 'SPN',
  isPreemptive: false,
  orderReadyQueue(readyQueue, processMap) {
    return sortSPN(readyQueue, processMap);
  },
  selectNext(readyQueue, processMap, time) {
    const ordered = sortSPN(readyQueue, processMap);
    const selectedPid = ordered[0]!;
    const selected = processMap.get(selectedPid)!;
    return {
      selectedPid,
      explanation: {
        time,
        algorithm: 'SPN',
        selectedPid,
        summary: `Selected ${selectedPid} because it has the shortest burst time (BT=${selected.burstTime}) among ready processes.`,
        candidates: buildCandidateEvaluations(ordered, processMap, time),
      },
    };
  },
};

export function runSPN(
  processes: readonly ProcessInput[],
  config?: Partial<Omit<SchedulingConfig, 'algorithm'>>
): SimulationResult {
  return executeSchedulingPolicy(processes, spnPolicy, config);
}
