import {
  type AllocationOperation,
  type ContiguousAllocationResult,
} from '@/core/memory/types';
import { executeContiguousAllocation } from './engine';

/**
 * Best Fit: selects the smallest free hole that is large enough (tie-breaker: lowest address).
 */
export function runBestFit(
  totalMemory: number,
  operations: readonly AllocationOperation[]
): ContiguousAllocationResult {
  return executeContiguousAllocation('BEST_FIT', totalMemory, operations, (segments, size) => {
    let bestIndex = -1;
    let bestSize = Number.POSITIVE_INFINITY;

    for (let i = 0; i < segments.length; i += 1) {
      const seg = segments[i]!;
      if (seg.kind === 'free' && seg.size >= size && seg.size < bestSize) {
        bestSize = seg.size;
        bestIndex = i;
      }
    }

    return bestIndex;
  });
}
