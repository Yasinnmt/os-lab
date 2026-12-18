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

function sortSRTF(
  readyQueue: readonly string[],
  processMap: ReadonlyMap<string, MutableProcessState>
): string[] {
  return [...readyQueue].sort((a, b) => {
    const pa = processMap.get(a)!;
    const pb = processMap.get(b)!;
    if (pa.remainingTime !== pb.remainingTime) {
      return pa.remainingTime - pb.remainingTime;
    }
    return compareByArrivalThenPid(pa, pb);
  });
}

export const srtfPolicy: SchedulingPolicy = {
  id: 'SRTF',
  isPreemptive: true,
  orderReadyQueue(readyQueue, processMap) {
    return sortSRTF(readyQueue, processMap);
  },
  selectNext(readyQueue, processMap, time) {
    const ordered = sortSRTF(readyQueue, processMap);
    const selectedPid = ordered[0]!;
    const selected = processMap.get(selectedPid)!;
    return {
      selectedPid,
      explanation: {
        time,
        algorithm: 'SRTF',
        selectedPid,
        summary: `Selected ${selectedPid} because it has the smallest remaining time (${selected.remainingTime}) among ready processes.`,
        candidates: buildCandidateEvaluations(ordered, processMap, time),
      },
    };
  },
  shouldPreempt(runningPid, readyQueue, processMap, time) {
    const running = processMap.get(runningPid)!;
    const ordered = sortSRTF(readyQueue, processMap);
    const bestReadyPid = ordered[0];
    if (!bestReadyPid) {
      return { preempt: false };
    }
    const bestReady = processMap.get(bestReadyPid)!;
    // Per D-01: preserve currently running process when remaining times are equal
    if (bestReady.remainingTime < running.remainingTime) {
      return {
        preempt: true,
        reason: `Preempted ${running.pid} (remaining=${running.remainingTime}) at t=${time} because ${bestReady.pid} has a shorter remaining time (${bestReady.remainingTime}).`,
      };
    }
    return { preempt: false };
  },
};

export function runSRTF(
  processes: readonly ProcessInput[],
  config?: Partial<Omit<SchedulingConfig, 'algorithm'>>
): SimulationResult {
  return executeSchedulingPolicy(processes, srtfPolicy, config);
}
