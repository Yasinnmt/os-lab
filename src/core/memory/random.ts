import {
  type AllocationOperation,
  type RandomAllocationWorkloadOptions,
  type RandomReferenceStringOptions,
} from '@/core/memory/types';
import {
  MAX_REFERENCE_LENGTH,
  MAX_TOTAL_MEMORY,
  MIN_TOTAL_MEMORY,
} from '@/core/memory/validation';
import { getProcessColor } from '@/core/scheduling/types/colors';

/**
 * Mulberry32 deterministic PRNG for reproducible test and simulation generation.
 */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export const DEFAULT_RANDOM_REFERENCE_OPTIONS: RandomReferenceStringOptions = {
  length: 16,
  minPage: 0,
  maxPage: 7,
  localityBias: false,
};

export const DEFAULT_RANDOM_ALLOCATION_OPTIONS: RandomAllocationWorkloadOptions = {
  totalMemory: 256,
  operationCount: 10,
  minBlockSize: 16,
  maxBlockSize: 80,
  includeCompaction: false,
};

/**
 * Generates a deterministic (when seeded) page reference string with optional working-set locality bias.
 */
export function generateRandomReferenceString(
  options: Partial<RandomReferenceStringOptions> = {}
): number[] {
  const length = Math.floor(options.length ?? DEFAULT_RANDOM_REFERENCE_OPTIONS.length);
  const minPage = Math.floor(options.minPage ?? DEFAULT_RANDOM_REFERENCE_OPTIONS.minPage);
  const maxPage = Math.floor(options.maxPage ?? DEFAULT_RANDOM_REFERENCE_OPTIONS.maxPage);
  const localityBias =
    options.localityBias ?? DEFAULT_RANDOM_REFERENCE_OPTIONS.localityBias;

  if (!Number.isInteger(length) || length < 1 || length > MAX_REFERENCE_LENGTH) {
    throw new Error(
      `Reference string length must be an integer between 1 and ${MAX_REFERENCE_LENGTH}.`
    );
  }
  if (!Number.isInteger(minPage) || !Number.isInteger(maxPage) || minPage < 0 || maxPage < minPage) {
    throw new Error('Page range must satisfy 0 <= minPage <= maxPage.');
  }

  const rng = options.seed !== undefined ? createRng(options.seed) : () => Math.random();
  const pages: number[] = [];

  if (!localityBias || maxPage - minPage <= 2) {
    for (let i = 0; i < length; i += 1) {
      pages.push(randomInt(rng, minPage, maxPage));
    }
    return pages;
  }

  // Working-set locality: cluster references within a 3-page window that occasionally shifts
  const windowSize = Math.min(3, maxPage - minPage + 1);
  let windowStart = randomInt(rng, minPage, maxPage - windowSize + 1);

  for (let i = 0; i < length; i += 1) {
    if (i > 0 && i % 5 === 0) {
      windowStart = randomInt(rng, minPage, maxPage - windowSize + 1);
    }

    if (rng() < 0.75) {
      pages.push(randomInt(rng, windowStart, windowStart + windowSize - 1));
    } else {
      pages.push(randomInt(rng, minPage, maxPage));
    }
  }

  return pages;
}

/**
 * Generates a valid, deterministic (when seeded) contiguous memory allocation workload
 * with balanced ALLOCATE, DEALLOCATE, and optional COMPACT operations.
 */
export function generateRandomAllocationWorkload(
  options: Partial<RandomAllocationWorkloadOptions> = {}
): { totalMemory: number; operations: AllocationOperation[] } {
  const totalMemory = Math.floor(
    options.totalMemory ?? DEFAULT_RANDOM_ALLOCATION_OPTIONS.totalMemory
  );
  const operationCount = Math.floor(
    options.operationCount ?? DEFAULT_RANDOM_ALLOCATION_OPTIONS.operationCount
  );
  const minBlockSize = Math.floor(
    options.minBlockSize ?? DEFAULT_RANDOM_ALLOCATION_OPTIONS.minBlockSize
  );
  const maxBlockSize = Math.floor(
    options.maxBlockSize ?? DEFAULT_RANDOM_ALLOCATION_OPTIONS.maxBlockSize
  );
  const includeCompaction =
    options.includeCompaction ?? DEFAULT_RANDOM_ALLOCATION_OPTIONS.includeCompaction;

  if (
    !Number.isInteger(totalMemory) ||
    totalMemory < MIN_TOTAL_MEMORY ||
    totalMemory > MAX_TOTAL_MEMORY
  ) {
    throw new Error(
      `Total memory must be an integer between ${MIN_TOTAL_MEMORY} and ${MAX_TOTAL_MEMORY}.`
    );
  }
  if (!Number.isInteger(operationCount) || operationCount < 1 || operationCount > 40) {
    throw new Error('Operation count must be an integer between 1 and 40.');
  }
  if (
    !Number.isInteger(minBlockSize) ||
    !Number.isInteger(maxBlockSize) ||
    minBlockSize < 1 ||
    maxBlockSize < minBlockSize ||
    maxBlockSize > totalMemory
  ) {
    throw new Error('Block size range must satisfy 1 <= minBlockSize <= maxBlockSize <= totalMemory.');
  }

  const rng = options.seed !== undefined ? createRng(options.seed) : () => Math.random();
  const operations: AllocationOperation[] = [];
  const activePids: string[] = [];
  let nextPidNumber = 1;
  let compactionInserted = false;

  for (let i = 0; i < operationCount; i += 1) {
    const id = `op-${i + 1}`;

    // Insert one compaction near 70% progress if requested and fragmentation is likely
    if (
      includeCompaction &&
      !compactionInserted &&
      activePids.length >= 2 &&
      i >= Math.floor(operationCount * 0.65)
    ) {
      operations.push({ id, type: 'COMPACT' });
      compactionInserted = true;
      continue;
    }

    const shouldDeallocate =
      activePids.length >= 2 && (activePids.length >= 4 || rng() < 0.35);

    if (shouldDeallocate) {
      const removeIdx = randomInt(rng, 0, activePids.length - 1);
      const [pid] = activePids.splice(removeIdx, 1);
      operations.push({
        id,
        type: 'DEALLOCATE',
        pid: pid!,
      });
    } else {
      const pid = `P${nextPidNumber}`;
      const color = getProcessColor(nextPidNumber - 1);
      nextPidNumber += 1;
      activePids.push(pid);

      // Snap sizes to multiples of 4 when range permits for cleaner address math
      const rawSize = randomInt(rng, minBlockSize, maxBlockSize);
      const size =
        maxBlockSize - minBlockSize >= 8
          ? Math.max(minBlockSize, Math.min(maxBlockSize, Math.round(rawSize / 4) * 4))
          : rawSize;

      operations.push({
        id,
        type: 'ALLOCATE',
        pid,
        size,
        color,
      });
    }
  }

  return { totalMemory, operations };
}
