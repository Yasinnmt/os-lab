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

function sortFCFS(
  readyQueue: readonly string[],
  processMap: ReadonlyMap<string, MutableProcessState>
): string[] {
  return [...readyQueue].sort((a, b) =>
    compareByArrivalThenPid(processMap.get(a)!, processMap.get(b)!)
  );
}

export const fcfsPolicy: SchedulingPolicy = {
  id: 'FCFS',
  isPreemptive: false,
  orderReadyQueue(readyQueue, processMap) {
    return sortFCFS(readyQueue, processMap);
  },
  selectNext(readyQueue, processMap, time) {
    const ordered = sortFCFS(readyQueue, processMap);
    const selectedPid = ordered[0]!;
    const selected = processMap.get(selectedPid)!;
    return {
      selectedPid,
      explanation: {
        time,
        algorithm: 'FCFS',
        selectedPid,
        summary: `Selected ${selectedPid} because it arrived earliest (AT=${selected.arrivalTime}) in arrival order.`,
        candidates: buildCandidateEvaluations(ordered, processMap, time),
      },
    };
  },
};

export function runFCFS(
  processes: readonly ProcessInput[],
  config?: Partial<Omit<SchedulingConfig, 'algorithm'>>
): SimulationResult {
  return executeSchedulingPolicy(processes, fcfsPolicy, config);
}
