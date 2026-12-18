import {
  type AllocationAlgorithmId,
  type AllocationOperation,
  type AllocationStep,
  type AllocationStepMetrics,
  type ContiguousAllocationMetrics,
  type ContiguousAllocationResult,
  type MemorySegment,
} from '@/core/memory/types';
import { validateContiguousAllocationInput } from '@/core/memory/validation';
import { getProcessColor } from '@/core/scheduling/types/colors';

export type HoleSelector = (
  segments: readonly MemorySegment[],
  requestedSize: number,
  nextFitPointer: number
) => number;

export function cloneSegments(segments: readonly MemorySegment[]): MemorySegment[] {
  return segments.map((s) => ({ ...s }));
}

export function computeStepMetrics(
  segments: readonly MemorySegment[],
  totalMemory: number
): AllocationStepMetrics {
  let allocatedMemory = 0;
  let freeMemory = 0;
  let holeCount = 0;
  let largestFreeHole = 0;

  for (const seg of segments) {
    if (seg.kind === 'allocated') {
      allocatedMemory += seg.size;
    } else {
      freeMemory += seg.size;
      holeCount += 1;
      if (seg.size > largestFreeHole) {
        largestFreeHole = seg.size;
      }
    }
  }

  const utilization = totalMemory === 0 ? 0 : (allocatedMemory / totalMemory) * 100;
  // D-13: External Fragmentation (%) = totalFree === 0 ? 0 : ((totalFree - largestFreeHole) / totalFree) * 100
  const externalFragmentation =
    freeMemory === 0 ? 0 : ((freeMemory - largestFreeHole) / freeMemory) * 100;

  return {
    allocatedMemory,
    freeMemory,
    utilization,
    holeCount,
    largestFreeHole,
    externalFragmentation,
  };
}

/**
 * Verifies memory invariants: contiguous [0, totalMemory), no overlaps, positive sizes.
 */
export function assertMemoryInvariants(
  segments: readonly MemorySegment[],
  totalMemory: number
): void {
  let cursor = 0;
  for (const seg of segments) {
    if (seg.size <= 0 || seg.end - seg.start !== seg.size) {
      throw new Error(`Memory invariant violated: invalid segment size at [${seg.start}, ${seg.end}).`);
    }
    if (seg.start !== cursor) {
      throw new Error(
        `Memory invariant violated: gap or overlap at address ${cursor} (found segment starting at ${seg.start}).`
      );
    }
    cursor = seg.end;
  }
  if (cursor !== totalMemory) {
    throw new Error(
      `Memory invariant violated: total span ${cursor} does not equal totalMemory ${totalMemory}.`
    );
  }
}

/**
 * Immediately coalesces adjacent free holes (D-12).
 * Returns the coalesced segments and how many holes were merged away.
 */
function coalesceFreeHoles(segments: MemorySegment[], stepIndex: number): {
  segments: MemorySegment[];
  mergedCount: number;
} {
  const result: MemorySegment[] = [];
  let mergedCount = 0;

  for (const seg of segments) {
    const prev = result[result.length - 1];
    if (seg.kind === 'free' && prev && prev.kind === 'free') {
      prev.end = seg.end;
      prev.size = prev.end - prev.start;
      prev.id = `free-${prev.start}-${prev.end}-s${stepIndex}`;
      mergedCount += 1;
    } else {
      result.push({ ...seg });
    }
  }

  return { segments: result, mergedCount };
}

/**
 * Core deterministic Contiguous Memory Allocation simulator shared by all 4 fit policies.
 */
export function executeContiguousAllocation(
  algorithm: AllocationAlgorithmId,
  totalMemory: number,
  operations: readonly AllocationOperation[],
  selectHole: HoleSelector
): ContiguousAllocationResult {
  const validation = validateContiguousAllocationInput({
    algorithm,
    totalMemory,
    operations,
  });
  if (!validation.valid) {
    throw new Error(validation.errors.map((e) => e.message).join(' '));
  }

  const initialSegments: MemorySegment[] = [
    {
      id: `free-0-${totalMemory}`,
      kind: 'free',
      start: 0,
      end: totalMemory,
      size: totalMemory,
    },
  ];

  let segments = cloneSegments(initialSegments);
  let nextFitPointer = 0;
  let colorCounter = 0;
  const pidColors = new Map<string, string>();
  const steps: AllocationStep[] = [];

  let totalAllocRequests = 0;
  let successfulAllocations = 0;
  let failedAllocations = 0;

  operations.forEach((op, stepIndex) => {
    if (op.type === 'ALLOCATE') {
      totalAllocRequests += 1;
      const pid = op.pid.trim();

      // Prevent duplicate active PID in memory
      const alreadyAllocated = segments.some(
        (s) => s.kind === 'allocated' && s.pid === pid
      );
      if (alreadyAllocated) {
        failedAllocations += 1;
        const metrics = computeStepMetrics(segments, totalMemory);
        steps.push({
          stepIndex,
          operation: { ...op },
          outcome: 'failed',
          segments: cloneSegments(segments),
          affectedSegmentId: null,
          nextFitPointer,
          coalescedHoleCount: 0,
          metrics,
          explanation: `Allocation of ${pid} (${op.size} KB) failed: ${pid} is already allocated in memory.`,
        });
        return;
      }

      const holeIndex = selectHole(segments, op.size, nextFitPointer);
      if (holeIndex === -1) {
        failedAllocations += 1;
        const metrics = computeStepMetrics(segments, totalMemory);
        const reason =
          metrics.freeMemory >= op.size
            ? `External fragmentation: total free memory is ${metrics.freeMemory} KB, but largest contiguous hole is only ${metrics.largestFreeHole} KB.`
            : `Insufficient free memory (${metrics.freeMemory} KB available for ${op.size} KB request).`;

        steps.push({
          stepIndex,
          operation: { ...op },
          outcome: 'failed',
          segments: cloneSegments(segments),
          affectedSegmentId: null,
          nextFitPointer,
          coalescedHoleCount: 0,
          metrics,
          explanation: `Allocation of ${pid} (${op.size} KB) failed. ${reason}`,
        });
        return;
      }

      const hole = segments[holeIndex]!;
      const color =
        op.color ??
        pidColors.get(pid) ??
        (() => {
          const assigned = getProcessColor(colorCounter);
          colorCounter += 1;
          return assigned;
        })();
      pidColors.set(pid, color);

      const allocId = `alloc-${pid}-${hole.start}-${hole.start + op.size}-s${stepIndex}`;
      const allocatedSeg: MemorySegment = {
        id: allocId,
        kind: 'allocated',
        start: hole.start,
        end: hole.start + op.size,
        size: op.size,
        pid,
        color,
      };

      const replacement: MemorySegment[] = [allocatedSeg];
      if (hole.size > op.size) {
        const remStart = hole.start + op.size;
        replacement.push({
          id: `free-${remStart}-${hole.end}-s${stepIndex}`,
          kind: 'free',
          start: remStart,
          end: hole.end,
          size: hole.end - remStart,
        });
      }

      segments.splice(holeIndex, 1, ...replacement);
      nextFitPointer = allocatedSeg.end % totalMemory;
      successfulAllocations += 1;

      assertMemoryInvariants(segments, totalMemory);
      const metrics = computeStepMetrics(segments, totalMemory);

      steps.push({
        stepIndex,
        operation: { ...op },
        outcome: 'allocated',
        segments: cloneSegments(segments),
        affectedSegmentId: allocId,
        nextFitPointer,
        coalescedHoleCount: 0,
        metrics,
        explanation: `Allocated ${pid} (${op.size} KB) into hole [${hole.start}, ${hole.end}) -> block [${allocatedSeg.start}, ${allocatedSeg.end})${
          hole.size > op.size ? ` with ${hole.size - op.size} KB remainder.` : ' (exact fit).'
        }`,
      });
      return;
    }

    if (op.type === 'DEALLOCATE') {
      const pid = op.pid.trim();
      const targetIndex = segments.findIndex(
        (s) => s.kind === 'allocated' && s.pid === pid
      );

      if (targetIndex === -1) {
        const metrics = computeStepMetrics(segments, totalMemory);
        steps.push({
          stepIndex,
          operation: { ...op },
          outcome: 'ignored',
          segments: cloneSegments(segments),
          affectedSegmentId: null,
          nextFitPointer,
          coalescedHoleCount: 0,
          metrics,
          explanation: `Deallocate ${pid} ignored: process ${pid} is not currently allocated in memory.`,
        });
        return;
      }

      const target = segments[targetIndex]!;
      const freedSeg: MemorySegment = {
        id: `free-${target.start}-${target.end}-s${stepIndex}`,
        kind: 'free',
        start: target.start,
        end: target.end,
        size: target.size,
      };
      segments.splice(targetIndex, 1, freedSeg);

      const { segments: coalesced, mergedCount } = coalesceFreeHoles(segments, stepIndex);
      segments = coalesced;
      assertMemoryInvariants(segments, totalMemory);

      const metrics = computeStepMetrics(segments, totalMemory);
      const affected = segments.find(
        (s) => s.kind === 'free' && s.start <= target.start && s.end >= target.end
      );

      steps.push({
        stepIndex,
        operation: { ...op },
        outcome: 'deallocated',
        segments: cloneSegments(segments),
        affectedSegmentId: affected?.id ?? null,
        nextFitPointer,
        coalescedHoleCount: mergedCount,
        metrics,
        explanation:
          mergedCount > 0
            ? `Deallocated ${pid} (${target.size} KB) and coalesced with ${mergedCount} adjacent free hole${mergedCount > 1 ? 's' : ''} into [${affected?.start}, ${affected?.end}).`
            : `Deallocated ${pid} (${target.size} KB), creating free hole [${target.start}, ${target.end}).`,
      });
      return;
    }

    // COMPACT (D-12): place all allocated blocks contiguously from address 0 in existing address order
    const allocatedBlocks = segments.filter((s) => s.kind === 'allocated');
    const compacted: MemorySegment[] = [];
    let cursor = 0;

    for (const block of allocatedBlocks) {
      compacted.push({
        ...block,
        id: `alloc-${block.pid}-${cursor}-${cursor + block.size}-s${stepIndex}`,
        start: cursor,
        end: cursor + block.size,
      });
      cursor += block.size;
    }

    const totalFree = totalMemory - cursor;
    let freeId: string | null = null;
    if (totalFree > 0) {
      freeId = `free-${cursor}-${totalMemory}-s${stepIndex}`;
      compacted.push({
        id: freeId,
        kind: 'free',
        start: cursor,
        end: totalMemory,
        size: totalFree,
      });
    }

    segments = compacted;
    nextFitPointer = cursor % totalMemory;
    assertMemoryInvariants(segments, totalMemory);

    const metrics = computeStepMetrics(segments, totalMemory);
    steps.push({
      stepIndex,
      operation: { ...op },
      outcome: 'compacted',
      segments: cloneSegments(segments),
      affectedSegmentId: freeId,
      nextFitPointer,
      coalescedHoleCount: 0,
      metrics,
      explanation:
        totalFree > 0
          ? `Compacted ${allocatedBlocks.length} allocated block${allocatedBlocks.length === 1 ? '' : 's'} to [0, ${cursor}), consolidating all ${totalFree} KB free space into [${cursor}, ${totalMemory}).`
          : `Compaction ran on full memory (${totalMemory} KB allocated, 0 KB free).`,
    });
  });

  const finalStepMetrics =
    steps.length > 0
      ? steps[steps.length - 1]!.metrics
      : computeStepMetrics(initialSegments, totalMemory);

  const allocationSuccessRate =
    totalAllocRequests === 0 ? 100 : (successfulAllocations / totalAllocRequests) * 100;

  const metrics: ContiguousAllocationMetrics = {
    totalMemory,
    ...finalStepMetrics,
    totalAllocRequests,
    successfulAllocations,
    failedAllocations,
    allocationSuccessRate,
  };

  return {
    algorithm,
    totalMemory,
    initialSegments,
    steps,
    metrics,
  };
}
