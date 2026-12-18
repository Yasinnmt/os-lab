import {
  type AllocationOperation,
  type ContiguousAllocationResult,
} from '@/core/memory/types';
import { executeContiguousAllocation } from './engine';

/**
 * First Fit: selects the first free hole from address 0 that can fit the requested size.
 */
export function runFirstFit(
  totalMemory: number,
  operations: readonly AllocationOperation[]
): ContiguousAllocationResult {
  return executeContiguousAllocation('FIRST_FIT', totalMemory, operations, (segments, size) =>
    segments.findIndex((seg) => seg.kind === 'free' && seg.size >= size)
  );
}
