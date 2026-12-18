import { describe, expect, it } from 'vitest';
import {
  compareContiguousAllocation,
  runBestFit,
  runFirstFit,
  runNextFit,
  runWorstFit,
} from '@/core/memory/allocation';
import {
  ALL_ALLOCATION_ALGORITHMS,
  type AllocationOperation,
} from '@/core/memory/types';

// Creates two distinct holes: [0, 80) (size 80) and [120, 170) (size 50), plus [200, 300) (size 100)
const MULTI_HOLE_WORKLOAD: AllocationOperation[] = [
  { id: '1', type: 'ALLOCATE', pid: 'P1', size: 80 },  // [0, 80)
  { id: '2', type: 'ALLOCATE', pid: 'P2', size: 40 },  // [80, 120)
  { id: '3', type: 'ALLOCATE', pid: 'P3', size: 50 },  // [120, 170)
  { id: '4', type: 'ALLOCATE', pid: 'P4', size: 30 },  // [170, 200)
  { id: '5', type: 'DEALLOCATE', pid: 'P1' },          // hole [0, 80) = 80
  { id: '6', type: 'DEALLOCATE', pid: 'P3' },          // hole [120, 170) = 50; tail hole [200, 300) = 100
  { id: '7', type: 'ALLOCATE', pid: 'P5', size: 45 },  // key decision step!
];

describe('Contiguous Memory Allocation Core Engine (T-37)', () => {
  it('selects distinct exact holes for First Fit, Best Fit, Worst Fit, and Next Fit', () => {
    const ff = runFirstFit(300, MULTI_HOLE_WORKLOAD);
    const bf = runBestFit(300, MULTI_HOLE_WORKLOAD);
    const wf = runWorstFit(300, MULTI_HOLE_WORKLOAD);
    const nf = runNextFit(300, MULTI_HOLE_WORKLOAD);

    const p5FF = ff.steps[6]!.segments.find((s) => s.pid === 'P5')!;
    const p5BF = bf.steps[6]!.segments.find((s) => s.pid === 'P5')!;
    const p5WF = wf.steps[6]!.segments.find((s) => s.pid === 'P5')!;
    const p5NF = nf.steps[6]!.segments.find((s) => s.pid === 'P5')!;

    // First Fit picks first hole [0, 80) -> [0, 45)
    expect(p5FF.start).toBe(0);
    expect(p5FF.end).toBe(45);

    // Best Fit picks smallest fitting hole [120, 170) (size 50) -> [120, 165)
    expect(p5BF.start).toBe(120);
    expect(p5BF.end).toBe(165);

    // Worst Fit picks largest hole [200, 300) (size 100) -> [200, 245)
    expect(p5WF.start).toBe(200);
    expect(p5WF.end).toBe(245);

    // Next Fit last allocation ended at 200 (P4), so picks [200, 300) -> [200, 245)
    expect(p5NF.start).toBe(200);
    expect(p5NF.end).toBe(245);
  });

  it('wraps around to address 0 in Next Fit when no fitting hole exists after pointer', () => {
    const ops: AllocationOperation[] = [
      { id: '1', type: 'ALLOCATE', pid: 'P1', size: 60 }, // [0, 60)
      { id: '2', type: 'ALLOCATE', pid: 'P2', size: 60 }, // [60, 120)
      { id: '3', type: 'ALLOCATE', pid: 'P3', size: 60 }, // [120, 180), pointer = 180, tail = 20
      { id: '4', type: 'DEALLOCATE', pid: 'P1' },         // hole [0, 60)
      { id: '5', type: 'ALLOCATE', pid: 'P4', size: 50 }, // tail [180,200) too small -> wraps to [0, 50)
    ];

    const res = runNextFit(200, ops);
    const p4 = res.steps[4]!.segments.find((s) => s.pid === 'P4')!;
    expect(p4.start).toBe(0);
    expect(p4.end).toBe(50);
    expect(res.steps[4]!.nextFitPointer).toBe(50);
  });

  it('immediately coalesces left, right, and both-side adjacent free holes on deallocate (D-12)', () => {
    const ops: AllocationOperation[] = [
      { id: '1', type: 'ALLOCATE', pid: 'P1', size: 50 }, // [0, 50)
      { id: '2', type: 'ALLOCATE', pid: 'P2', size: 50 }, // [50, 100)
      { id: '3', type: 'ALLOCATE', pid: 'P3', size: 50 }, // [100, 150)
      { id: '4', type: 'ALLOCATE', pid: 'P4', size: 50 }, // [150, 200)
      { id: '5', type: 'DEALLOCATE', pid: 'P1' },         // free [0, 50)
      { id: '6', type: 'DEALLOCATE', pid: 'P3' },         // free [100, 150)
      { id: '7', type: 'DEALLOCATE', pid: 'P2' },         // merges BOTH left [0,50) and right [100,150) -> [0, 150)
    ];

    const res = runFirstFit(200, ops);
    const step7 = res.steps[6]!;
    expect(step7.outcome).toBe('deallocated');
    expect(step7.coalescedHoleCount).toBe(2);
    expect(step7.segments).toHaveLength(2);
    expect(step7.segments[0]).toMatchObject({ kind: 'free', start: 0, end: 150, size: 150 });
    expect(step7.segments[1]).toMatchObject({ kind: 'allocated', pid: 'P4', start: 150, end: 200 });
  });

  it('detects external fragmentation failure and resolves it with compaction (D-12, D-13)', () => {
    const ops: AllocationOperation[] = [
      { id: '1', type: 'ALLOCATE', pid: 'P1', size: 60 }, // [0, 60)
      { id: '2', type: 'ALLOCATE', pid: 'P2', size: 40 }, // [60, 100)
      { id: '3', type: 'ALLOCATE', pid: 'P3', size: 60 }, // [100, 160)
      { id: '4', type: 'ALLOCATE', pid: 'P4', size: 40 }, // [160, 200)
      { id: '5', type: 'DEALLOCATE', pid: 'P1' },         // free [0, 60)
      { id: '6', type: 'DEALLOCATE', pid: 'P3' },         // free [100, 160) -> totalFree=120, largestHole=60
      { id: '7', type: 'ALLOCATE', pid: 'P5', size: 100 }, // FAILS due to external fragmentation (50%)
      { id: '8', type: 'COMPACT' },                       // P2[0,40), P4[40,80), FREE[80,200)
      { id: '9', type: 'ALLOCATE', pid: 'P5', size: 100 }, // SUCCEEDS at [80, 180)
    ];

    const res = runFirstFit(200, ops);

    // Step 6 (index 6): P5 fails despite 120 KB free
    const failedStep = res.steps[6]!;
    expect(failedStep.outcome).toBe('failed');
    expect(failedStep.metrics.freeMemory).toBe(120);
    expect(failedStep.metrics.largestFreeHole).toBe(60);
    // D-13: ((120 - 60) / 120) * 100 = 50%
    expect(failedStep.metrics.externalFragmentation).toBeCloseTo(50, 5);

    // Step 7 (index 7): Compaction
    const compactStep = res.steps[7]!;
    expect(compactStep.outcome).toBe('compacted');
    expect(compactStep.metrics.holeCount).toBe(1);
    expect(compactStep.metrics.largestFreeHole).toBe(120);
    expect(compactStep.metrics.externalFragmentation).toBe(0);
    expect(compactStep.segments.map((s) => `${s.kind}:${s.pid ?? 'FREE'}:${s.start}-${s.end}`)).toEqual([
      'allocated:P2:0-40',
      'allocated:P4:40-80',
      'free:FREE:80-200',
    ]);

    // Step 8 (index 8): P5 now allocates cleanly
    const retryStep = res.steps[8]!;
    expect(retryStep.outcome).toBe('allocated');
    expect(retryStep.segments.find((s) => s.pid === 'P5')).toMatchObject({
      start: 80,
      end: 180,
      size: 100,
    });

    expect(res.metrics.totalAllocRequests).toBe(6);
    expect(res.metrics.successfulAllocations).toBe(5);
    expect(res.metrics.failedAllocations).toBe(1);
  });

  it('compares all 4 allocation algorithms on identical inputs', () => {
    const comparison = compareContiguousAllocation(300, MULTI_HOLE_WORKLOAD);
    expect(Object.keys(comparison.results)).toEqual([...ALL_ALLOCATION_ALGORITHMS]);
    for (const algo of ALL_ALLOCATION_ALGORITHMS) {
      expect(comparison.results[algo].totalMemory).toBe(300);
      expect(comparison.results[algo].steps).toHaveLength(MULTI_HOLE_WORKLOAD.length);
    }
  });
});
