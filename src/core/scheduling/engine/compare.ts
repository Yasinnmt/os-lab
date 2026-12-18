import { calculateProcessMetrics, calculateSystemMetrics } from '@/core/metrics';
import { runSimulation } from '@/core/scheduling/engine';
import {
  ALL_ALGORITHMS,
  type AlgorithmComparisonEntry,
  type ProcessInput,
} from '@/core/scheduling/types';

export interface ComparisonConfig {
  readonly quantum: number;
  readonly contextSwitchOverhead: number;
}

/**
 * Runs all five scheduling algorithms against the exact same process dataset and shared config (T-25).
 * Never mutates the input dataset.
 */
export function compareAllAlgorithms(
  processes: readonly ProcessInput[],
  config: ComparisonConfig
): AlgorithmComparisonEntry[] {
  return ALL_ALGORITHMS.map((algorithm) => {
    const result = runSimulation(processes, {
      algorithm,
      quantum: config.quantum,
      contextSwitchOverhead: config.contextSwitchOverhead,
    });
    const processMetrics = calculateProcessMetrics(result);
    const systemMetrics = calculateSystemMetrics(result, processMetrics);

    return {
      algorithm,
      result,
      processMetrics,
      systemMetrics,
    };
  });
}
