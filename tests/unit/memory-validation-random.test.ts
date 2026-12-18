import { describe, expect, it } from 'vitest';
import {
  generateRandomAllocationWorkload,
  generateRandomReferenceString,
} from '@/core/memory/random';
import {
  ALL_ALLOCATION_ALGORITHMS,
  ALL_PAGE_REPLACEMENT_ALGORITHMS,
  type AllocationOperation,
  type PageReplacementAlgorithmId,
} from '@/core/memory/types';
import {
  MAX_FRAME_COUNT,
  MIN_FRAME_COUNT,
  parseReferenceString,
  validateContiguousAllocationInput,
  validatePageReplacementInput,
} from '@/core/memory/validation';

describe('Memory Management Validation (T-35)', () => {
  describe('parseReferenceString', () => {
    it('parses comma- and space-separated non-negative integers', () => {
      const result = parseReferenceString('7, 0, 1 2,0   3, 0, 4');
      expect(result.errors).toHaveLength(0);
      expect(result.pages).toEqual([7, 0, 1, 2, 0, 3, 0, 4]);
    });

    it('rejects empty string, negative numbers, and non-numeric tokens', () => {
      expect(parseReferenceString('   ').errors.length).toBeGreaterThan(0);

      const neg = parseReferenceString('1, -2, 3');
      expect(neg.errors.some((e) => e.message.includes('negative'))).toBe(true);

      const bad = parseReferenceString('1, abc, 3.5');
      expect(bad.errors).toHaveLength(2);
    });
  });

  describe('validatePageReplacementInput', () => {
    it('accepts valid page replacement configurations', () => {
      const ref = [1, 2, 3, 4, 1, 2, 5];
      const snapshot = [...ref];
      const result = validatePageReplacementInput({
        algorithm: 'LRU',
        frameCount: 3,
        referenceString: ref,
      });

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(ref).toEqual(snapshot); // does not mutate input
    });

    it('rejects invalid frame counts (< 1, > 10, non-integer)', () => {
      expect(
        validatePageReplacementInput({
          algorithm: 'FIFO',
          frameCount: MIN_FRAME_COUNT - 1,
          referenceString: [1, 2],
        }).valid
      ).toBe(false);

      expect(
        validatePageReplacementInput({
          algorithm: 'FIFO',
          frameCount: MAX_FRAME_COUNT + 1,
          referenceString: [1, 2],
        }).valid
      ).toBe(false);

      expect(
        validatePageReplacementInput({
          algorithm: 'FIFO',
          frameCount: 2.5,
          referenceString: [1, 2],
        }).valid
      ).toBe(false);
    });

    it('rejects empty reference string, negative pages, and invalid algorithm', () => {
      expect(
        validatePageReplacementInput({
          algorithm: 'OPT',
          frameCount: 3,
          referenceString: [],
        }).valid
      ).toBe(false);

      expect(
        validatePageReplacementInput({
          algorithm: 'CLOCK',
          frameCount: 3,
          referenceString: [0, -1, 2],
        }).valid
      ).toBe(false);

      expect(
        validatePageReplacementInput({
          algorithm: 'UNKNOWN' as PageReplacementAlgorithmId,
          frameCount: 3,
          referenceString: [0, 1],
        }).valid
      ).toBe(false);
    });
  });

  describe('validateContiguousAllocationInput', () => {
    it('accepts valid allocation workloads with ALLOCATE, DEALLOCATE, and COMPACT', () => {
      const ops: AllocationOperation[] = [
        { id: '1', type: 'ALLOCATE', pid: 'P1', size: 64 },
        { id: '2', type: 'ALLOCATE', pid: 'P2', size: 32 },
        { id: '3', type: 'DEALLOCATE', pid: 'P1' },
        { id: '4', type: 'COMPACT' },
      ];
      const result = validateContiguousAllocationInput({
        algorithm: 'FIRST_FIT',
        totalMemory: 256,
        operations: ops,
      });

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('rejects invalid totalMemory, empty operations, and invalid allocation requests', () => {
      expect(
        validateContiguousAllocationInput({
          algorithm: 'BEST_FIT',
          totalMemory: 8,
          operations: [{ id: '1', type: 'ALLOCATE', pid: 'P1', size: 4 }],
        }).valid
      ).toBe(false);

      expect(
        validateContiguousAllocationInput({
          algorithm: 'WORST_FIT',
          totalMemory: 256,
          operations: [],
        }).valid
      ).toBe(false);

      const badOps = validateContiguousAllocationInput({
        algorithm: 'NEXT_FIT',
        totalMemory: 128,
        operations: [
          { id: '1', type: 'ALLOCATE', pid: ' ', size: 32 },
          { id: '2', type: 'ALLOCATE', pid: 'P2', size: 0 },
          { id: '3', type: 'ALLOCATE', pid: 'P3', size: 256 },
          { id: '4', type: 'DEALLOCATE', pid: '' },
        ],
      });
      expect(badOps.valid).toBe(false);
      expect(badOps.errors).toHaveLength(4);
    });
  });
});

describe('Memory Management Seeded Random Generators (T-35)', () => {
  it('generates deterministic, valid page reference strings with and without locality bias', () => {
    const a = generateRandomReferenceString({
      length: 20,
      minPage: 0,
      maxPage: 7,
      localityBias: false,
      seed: 42,
    });
    const b = generateRandomReferenceString({
      length: 20,
      minPage: 0,
      maxPage: 7,
      localityBias: false,
      seed: 42,
    });
    expect(a).toEqual(b);
    expect(a).toHaveLength(20);
    expect(a.every((p) => Number.isInteger(p) && p >= 0 && p <= 7)).toBe(true);

    const locA = generateRandomReferenceString({
      length: 25,
      minPage: 1,
      maxPage: 9,
      localityBias: true,
      seed: 1337,
    });
    const locB = generateRandomReferenceString({
      length: 25,
      minPage: 1,
      maxPage: 9,
      localityBias: true,
      seed: 1337,
    });
    expect(locA).toEqual(locB);
    expect(
      validatePageReplacementInput({
        algorithm: ALL_PAGE_REPLACEMENT_ALGORITHMS[0]!,
        frameCount: 3,
        referenceString: locA,
      }).valid
    ).toBe(true);
  });

  it('throws on invalid random reference string ranges', () => {
    expect(() => generateRandomReferenceString({ length: 0 })).toThrow();
    expect(() => generateRandomReferenceString({ minPage: -1, maxPage: 5 })).toThrow();
    expect(() => generateRandomReferenceString({ minPage: 5, maxPage: 2 })).toThrow();
  });

  it('generates deterministic, valid contiguous allocation workloads', () => {
    const w1 = generateRandomAllocationWorkload({
      totalMemory: 256,
      operationCount: 12,
      minBlockSize: 16,
      maxBlockSize: 64,
      includeCompaction: true,
      seed: 99,
    });
    const w2 = generateRandomAllocationWorkload({
      totalMemory: 256,
      operationCount: 12,
      minBlockSize: 16,
      maxBlockSize: 64,
      includeCompaction: true,
      seed: 99,
    });

    expect(w1).toEqual(w2);
    expect(w1.operations).toHaveLength(12);
    expect(w1.operations.some((op) => op.type === 'COMPACT')).toBe(true);

    const validation = validateContiguousAllocationInput({
      algorithm: ALL_ALLOCATION_ALGORITHMS[0]!,
      totalMemory: w1.totalMemory,
      operations: w1.operations,
    });
    expect(validation.valid).toBe(true);
  });

  it('throws on invalid random allocation workload options', () => {
    expect(() => generateRandomAllocationWorkload({ totalMemory: 8 })).toThrow();
    expect(() => generateRandomAllocationWorkload({ operationCount: 0 })).toThrow();
    expect(() =>
      generateRandomAllocationWorkload({ totalMemory: 128, minBlockSize: 64, maxBlockSize: 200 })
    ).toThrow();
  });
});
