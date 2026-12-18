import {
  buildCandidateEvaluations,
  executeSchedulingPolicy,
  type SchedulingPolicy,
} from '@/core/scheduling/engine/kernel';
import type {
  ProcessInput,
  SchedulingConfig,
  SimulationResult,
} from '@/core/scheduling/types';

export const rrPolicy: SchedulingPolicy = {
  id: 'RR',
  isPreemptive: true,
  orderReadyQueue(readyQueue) {
    // Round Robin preserves strict FIFO order
    return [...readyQueue];
  },
  selectNext(readyQueue, processMap, time) {
    const selectedPid = readyQueue[0]!;
    const selected = processMap.get(selectedPid)!;
    return {
      selectedPid,
      explanation: {
        time,
        algorithm: 'RR',
        selectedPid,
        summary: `Selected ${selectedPid} from the front of the FIFO Ready Queue (remaining=${selected.remainingTime}).`,
        candidates: buildCandidateEvaluations(readyQueue, processMap, time),
      },
    };
  },
};

export function runRR(
  processes: readonly ProcessInput[],
  config?: Partial<Omit<SchedulingConfig, 'algorithm'>>
): SimulationResult {
  return executeSchedulingPolicy(processes, rrPolicy, config);
}
