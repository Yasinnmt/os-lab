/**
 * Core Domain Types for Memory Management (Page Replacement & Contiguous Allocation).
 * Zero React, Zustand, or DOM dependencies.
 */

export type PageReplacementAlgorithmId = 'FIFO' | 'OPT' | 'LRU' | 'CLOCK' | 'LFU';

export const ALL_PAGE_REPLACEMENT_ALGORITHMS: readonly PageReplacementAlgorithmId[] = [
  'FIFO',
  'OPT',
  'LRU',
  'CLOCK',
  'LFU',
] as const;

export interface PageReplacementMetadata {
  id: PageReplacementAlgorithmId;
  name: string;
  fullName: string;
  shortPrinciple: string;
  usesReferenceBit: boolean;
  usesFrequency: boolean;
}

export const PAGE_REPLACEMENT_METADATA: Record<
  PageReplacementAlgorithmId,
  PageReplacementMetadata
> = {
  FIFO: {
    id: 'FIFO',
    name: 'FIFO',
    fullName: 'First-In, First-Out',
    shortPrinciple: 'Evicts the oldest loaded page in memory (susceptible to Belady’s Anomaly).',
    usesReferenceBit: false,
    usesFrequency: false,
  },
  OPT: {
    id: 'OPT',
    name: 'OPT',
    fullName: 'Optimal (Belady)',
    shortPrinciple: 'Evicts the resident page not used for the longest period in the future.',
    usesReferenceBit: false,
    usesFrequency: false,
  },
  LRU: {
    id: 'LRU',
    name: 'LRU',
    fullName: 'Least Recently Used',
    shortPrinciple: 'Evicts the resident page with the oldest last-access timestamp.',
    usesReferenceBit: false,
    usesFrequency: false,
  },
  CLOCK: {
    id: 'CLOCK',
    name: 'Clock',
    fullName: 'Clock (Second Chance)',
    shortPrinciple: 'Scans frames circularly, giving R=1 pages a second chance before evicting R=0.',
    usesReferenceBit: true,
    usesFrequency: false,
  },
  LFU: {
    id: 'LFU',
    name: 'LFU',
    fullName: 'Least Frequently Used',
    shortPrinciple: 'Evicts the resident page with the lowest access count (LRU tie-breaker).',
    usesReferenceBit: false,
    usesFrequency: true,
  },
};

export interface PageReplacementConfig {
  algorithm: PageReplacementAlgorithmId;
  frameCount: number;
  referenceString: readonly number[];
}

export interface FrameSlotState {
  frameIndex: number;
  page: number | null;
  referenceBit?: 0 | 1;
  frequency?: number;
  loadedAtStep?: number;
  lastUsedStep?: number;
}

export type PageAccessOutcome = 'hit' | 'fault';

export interface PageReplacementStep {
  stepIndex: number;
  page: number;
  frames: readonly FrameSlotState[];
  outcome: PageAccessOutcome;
  targetFrameIndex: number;
  evictedPage: number | null;
  clockHand?: number;
  clockClearedFrames?: readonly number[];
  explanation: string;
}

export interface PageReplacementMetrics {
  totalReferences: number;
  pageFaults: number;
  pageHits: number;
  faultRate: number;
  hitRatio: number;
}

export interface PageReplacementResult {
  algorithm: PageReplacementAlgorithmId;
  frameCount: number;
  referenceString: readonly number[];
  steps: readonly PageReplacementStep[];
  metrics: PageReplacementMetrics;
}

export interface PageReplacementComparisonResult {
  frameCount: number;
  referenceString: readonly number[];
  results: Record<PageReplacementAlgorithmId, PageReplacementResult>;
}

export interface BeladySweepPoint {
  frameCount: number;
  fifoFaults: number;
  lruFaults: number;
  optFaults: number;
  isAnomalyIncrease: boolean;
}

export interface BeladyAnomalyTransition {
  fromFrames: number;
  toFrames: number;
  fromFaults: number;
  toFaults: number;
}

export interface BeladySweepResult {
  referenceString: readonly number[];
  maxFrames: number;
  points: readonly BeladySweepPoint[];
  anomalyDetected: boolean;
  anomalyTransitions: readonly BeladyAnomalyTransition[];
}

// ---------------------------------------------------------------------------
// Contiguous Memory Allocation Types
// ---------------------------------------------------------------------------

export type AllocationAlgorithmId = 'FIRST_FIT' | 'BEST_FIT' | 'WORST_FIT' | 'NEXT_FIT';

export const ALL_ALLOCATION_ALGORITHMS: readonly AllocationAlgorithmId[] = [
  'FIRST_FIT',
  'BEST_FIT',
  'WORST_FIT',
  'NEXT_FIT',
] as const;

export interface AllocationAlgorithmMetadata {
  id: AllocationAlgorithmId;
  name: string;
  shortPrinciple: string;
}

export const ALLOCATION_ALGORITHM_METADATA: Record<
  AllocationAlgorithmId,
  AllocationAlgorithmMetadata
> = {
  FIRST_FIT: {
    id: 'FIRST_FIT',
    name: 'First Fit',
    shortPrinciple: 'Allocates into the first free hole from address 0 that fits the request.',
  },
  BEST_FIT: {
    id: 'BEST_FIT',
    name: 'Best Fit',
    shortPrinciple: 'Allocates into the smallest free hole that is large enough.',
  },
  WORST_FIT: {
    id: 'WORST_FIT',
    name: 'Worst Fit',
    shortPrinciple: 'Allocates into the largest available free hole to leave sizable remainders.',
  },
  NEXT_FIT: {
    id: 'NEXT_FIT',
    name: 'Next Fit',
    shortPrinciple: 'Resumes searching from the end of the last allocation and wraps to address 0.',
  },
};

export type AllocationOperation =
  | {
      id: string;
      type: 'ALLOCATE';
      pid: string;
      size: number;
      color?: string;
    }
  | {
      id: string;
      type: 'DEALLOCATE';
      pid: string;
    }
  | {
      id: string;
      type: 'COMPACT';
    };

export interface ContiguousAllocationConfig {
  algorithm: AllocationAlgorithmId;
  totalMemory: number;
  operations: readonly AllocationOperation[];
}

export interface MemorySegment {
  id: string;
  kind: 'allocated' | 'free';
  start: number;
  end: number;
  size: number;
  pid?: string;
  color?: string;
}

export type AllocationStepOutcome =
  | 'allocated'
  | 'failed'
  | 'deallocated'
  | 'compacted'
  | 'ignored';

export interface AllocationStepMetrics {
  allocatedMemory: number;
  freeMemory: number;
  utilization: number;
  holeCount: number;
  largestFreeHole: number;
  externalFragmentation: number;
}

export interface AllocationStep {
  stepIndex: number;
  operation: AllocationOperation;
  outcome: AllocationStepOutcome;
  segments: readonly MemorySegment[];
  affectedSegmentId: string | null;
  nextFitPointer: number;
  coalescedHoleCount: number;
  metrics: AllocationStepMetrics;
  explanation: string;
}

export interface ContiguousAllocationMetrics extends AllocationStepMetrics {
  totalMemory: number;
  totalAllocRequests: number;
  successfulAllocations: number;
  failedAllocations: number;
  allocationSuccessRate: number;
}

export interface ContiguousAllocationResult {
  algorithm: AllocationAlgorithmId;
  totalMemory: number;
  initialSegments: readonly MemorySegment[];
  steps: readonly AllocationStep[];
  metrics: ContiguousAllocationMetrics;
}

export interface ContiguousAllocationComparisonResult {
  totalMemory: number;
  operations: readonly AllocationOperation[];
  results: Record<AllocationAlgorithmId, ContiguousAllocationResult>;
}

// ---------------------------------------------------------------------------
// Validation & Random Generator Contracts
// ---------------------------------------------------------------------------

export interface MemoryValidationError {
  field: string;
  message: string;
  index?: number;
}

export interface MemoryValidationResult {
  valid: boolean;
  errors: MemoryValidationError[];
}

export interface RandomReferenceStringOptions {
  length: number;
  minPage: number;
  maxPage: number;
  localityBias: boolean;
  seed?: number;
}

export interface RandomAllocationWorkloadOptions {
  totalMemory: number;
  operationCount: number;
  minBlockSize: number;
  maxBlockSize: number;
  includeCompaction: boolean;
  seed?: number;
}
