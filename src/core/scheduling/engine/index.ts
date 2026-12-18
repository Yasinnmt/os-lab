import { fcfsPolicy } from '@/core/scheduling/algorithms/fcfs';
import { hrrnPolicy } from '@/core/scheduling/algorithms/hrrn';
import { rrPolicy } from '@/core/scheduling/algorithms/rr';
import { spnPolicy } from '@/core/scheduling/algorithms/spn';
import { srtfPolicy } from '@/core/scheduling/algorithms/srtf';
import {
  executeSchedulingPolicy,
  type SchedulingPolicy,
} from '@/core/scheduling/engine/kernel';
import type {
  ProcessInput,
  SchedulingAlgorithmId,
  SchedulingConfig,
  SimulationResult,
} from '@/core/scheduling/types';

const POLICIES: Record<SchedulingAlgorithmId, SchedulingPolicy> = {
  FCFS: fcfsPolicy,
  SPN: spnPolicy,
  HRRN: hrrnPolicy,
  RR: rrPolicy,
  SRTF: srtfPolicy,
};

/**
 * Unified simulation engine entry point supporting all five approved algorithms.
 */
export function runSimulation(
  processes: readonly ProcessInput[],
  config: SchedulingConfig
): SimulationResult {
  const policy = POLICIES[config.algorithm];
  if (!policy) {
    throw new Error(`Unsupported scheduling algorithm: ${String(config.algorithm)}`);
  }
  return executeSchedulingPolicy(processes, policy, {
    quantum: config.quantum,
    contextSwitchOverhead: config.contextSwitchOverhead,
  });
}

export * from './navigator';
