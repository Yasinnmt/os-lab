import {
  ALL_ALLOCATION_ALGORITHMS,
  type AllocationAlgorithmId,
  type AllocationOperation,
  type ContiguousAllocationComparisonResult,
  type ContiguousAllocationConfig,
  type ContiguousAllocationResult,
} from '@/core/memory/types';
import { runBestFit } from './bestFit';
import { runFirstFit } from './firstFit';
import { runNextFit } from './nextFit';
import { runWorstFit } from './worstFit';

export { runBestFit, runFirstFit, runNextFit, runWorstFit };

export function runContiguousAllocation(
  config: ContiguousAllocationConfig
): ContiguousAllocationResult {
  switch (config.algorithm) {
    case 'FIRST_FIT':
      return runFirstFit(config.totalMemory, config.operations);
    case 'BEST_FIT':
      return runBestFit(config.totalMemory, config.operations);
    case 'WORST_FIT':
      return runWorstFit(config.totalMemory, config.operations);
    case 'NEXT_FIT':
      return runNextFit(config.totalMemory, config.operations);
    default: {
      const exhaustive: never = config.algorithm;
      throw new Error(`Unsupported allocation algorithm: ${String(exhaustive)}`);
    }
  }
}

export function compareContiguousAllocation(
  totalMemory: number,
  operations: readonly AllocationOperation[]
): ContiguousAllocationComparisonResult {
  const opsCopy = operations.map((op) => ({ ...op }));
  const results = {} as Record<AllocationAlgorithmId, ContiguousAllocationResult>;

  for (const algorithm of ALL_ALLOCATION_ALGORITHMS) {
    results[algorithm] = runContiguousAllocation({
      algorithm,
      totalMemory,
      operations: opsCopy,
    });
  }

  return {
    totalMemory,
    operations: opsCopy,
    results,
  };
}
