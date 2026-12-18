import {
  type AllocationOperation,
  type ContiguousAllocationResult,
} from '@/core/memory/types';
import { executeContiguousAllocation } from './engine';

/**
 * Worst Fit: selects the largest available free hole (tie-breaker: lowest address).
 */
export function runWorstFit(
  totalMemory: number,
  operations: readonly AllocationOperation[]
): ContiguousAllocationResult {
  return executeContiguousAllocation('WORST_FIT', totalMemory, operations, (segments, size) => {
    let worstIndex = -1;
    let worstSize = -1;

    for (let i = 0; i < segments.length; i += 1) {
      const seg = segments[i]!;
      if (seg.kind === 'free' && seg.size >= size && seg.size > worstSize) {
        worstSize = seg.size;
        worstIndex = i;
      }
    }

    return worstIndex;
  });
}
