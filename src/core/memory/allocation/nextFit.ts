import {
  type AllocationOperation,
  type ContiguousAllocationResult,
} from '@/core/memory/types';
import { executeContiguousAllocation } from './engine';

/**
 * Next Fit (D-12): resumes searching from nextFitPointer (end address of last allocation)
 * and wraps around to address 0 if no fitting hole is found before the end of memory.
 */
export function runNextFit(
  totalMemory: number,
  operations: readonly AllocationOperation[]
): ContiguousAllocationResult {
  return executeContiguousAllocation(
    'NEXT_FIT',
    totalMemory,
    operations,
    (segments, size, pointer) => {
      // First pass: holes at or after pointer (or containing pointer)
      for (let i = 0; i < segments.length; i += 1) {
        const seg = segments[i]!;
        if (seg.kind === 'free' && seg.end > pointer && seg.size >= size) {
          return i;
        }
      }
      // Wrap-around pass: holes before pointer from address 0
      for (let i = 0; i < segments.length; i += 1) {
        const seg = segments[i]!;
        if (seg.end > pointer) break;
        if (seg.kind === 'free' && seg.size >= size) {
          return i;
        }
      }
      return -1;
    }
  );
}
