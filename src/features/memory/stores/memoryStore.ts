import { create } from 'zustand';
import {
  compareContiguousAllocation,
  runContiguousAllocation,
} from '@/core/memory/allocation';
import {
  comparePageReplacement,
  runBeladySweep,
  runPageReplacement,
} from '@/core/memory/pageReplacement';
import {
  generateRandomAllocationWorkload,
  generateRandomReferenceString,
} from '@/core/memory/random';
import {
  type AllocationAlgorithmId,
  type AllocationOperation,
  type BeladySweepResult,
  type ContiguousAllocationComparisonResult,
  type ContiguousAllocationResult,
  type PageReplacementAlgorithmId,
  type PageReplacementComparisonResult,
  type PageReplacementResult,
  type RandomAllocationWorkloadOptions,
  type RandomReferenceStringOptions,
} from '@/core/memory/types';
import {
  parseReferenceString,
  validateContiguousAllocationInput,
  validatePageReplacementInput,
} from '@/core/memory/validation';
import { getProcessColor } from '@/core/scheduling/types/colors';

export type MemoryLabTab = 'page-replacement' | 'allocation';
export type MemoryPlaybackSpeed = 0.5 | 1 | 2 | 4;

export type NewAllocationOperation =
  | { type: 'ALLOCATE'; pid: string; size: number; color?: string }
  | { type: 'DEALLOCATE'; pid: string }
  | { type: 'COMPACT' };

const DEFAULT_REFERENCE_STRING = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
const DEFAULT_FRAME_COUNT = 3;

const DEFAULT_TOTAL_MEMORY = 256;
const DEFAULT_ALLOCATION_OPS: AllocationOperation[] = [
  { id: 'op-1', type: 'ALLOCATE', pid: 'P1', size: 64, color: getProcessColor(0) },
  { id: 'op-2', type: 'ALLOCATE', pid: 'P2', size: 48, color: getProcessColor(1) },
  { id: 'op-3', type: 'ALLOCATE', pid: 'P3', size: 64, color: getProcessColor(2) },
  { id: 'op-4', type: 'ALLOCATE', pid: 'P4', size: 32, color: getProcessColor(3) },
  { id: 'op-5', type: 'DEALLOCATE', pid: 'P1' },
  { id: 'op-6', type: 'DEALLOCATE', pid: 'P3' },
  { id: 'op-7', type: 'ALLOCATE', pid: 'P5', size: 96, color: getProcessColor(4) },
  { id: 'op-8', type: 'COMPACT' },
  { id: 'op-9', type: 'ALLOCATE', pid: 'P5', size: 96, color: getProcessColor(4) },
];

interface MemoryStoreState {
  activeTab: MemoryLabTab;
  activeScenarioName: string | null;

  // Page Replacement state
  prAlgorithm: PageReplacementAlgorithmId;
  frameCount: number;
  referenceInput: string;
  referenceString: number[];
  prResult: PageReplacementResult | null;
  prComparison: PageReplacementComparisonResult | null;
  beladySweep: BeladySweepResult | null;
  prStepIndex: number;
  prIsPlaying: boolean;
  prSpeed: MemoryPlaybackSpeed;
  prError: string | null;

  // Contiguous Allocation state
  allocAlgorithm: AllocationAlgorithmId;
  totalMemory: number;
  operations: AllocationOperation[];
  allocResult: ContiguousAllocationResult | null;
  allocComparison: ContiguousAllocationComparisonResult | null;
  allocStepIndex: number;
  allocIsPlaying: boolean;
  allocSpeed: MemoryPlaybackSpeed;
  allocError: string | null;

  // Navigation / tab actions
  setActiveTab: (tab: MemoryLabTab) => void;

  // Page Replacement actions
  setPrAlgorithm: (algo: PageReplacementAlgorithmId) => void;
  setFrameCount: (frames: number) => void;
  setReferenceInput: (raw: string) => void;
  loadPageReplacementPreset: (
    name: string,
    frameCount: number,
    referenceString: readonly number[],
    algorithm?: PageReplacementAlgorithmId
  ) => void;
  generateRandomReferences: (options?: Partial<RandomReferenceStringOptions>) => void;
  runPrSimulation: (startAtFirstStep?: boolean) => boolean;
  prNextStep: () => void;
  prPrevStep: () => void;
  prSetStep: (index: number) => void;
  prReset: () => void;
  setPrIsPlaying: (playing: boolean) => void;
  setPrSpeed: (speed: MemoryPlaybackSpeed) => void;

  // Contiguous Allocation actions
  setAllocAlgorithm: (algo: AllocationAlgorithmId) => void;
  setTotalMemory: (size: number) => void;
  addAllocationOperation: (op: NewAllocationOperation) => void;
  removeAllocationOperation: (id: string) => void;
  triggerCompactionOp: () => void;
  loadAllocationPreset: (
    name: string,
    totalMemory: number,
    operations: readonly AllocationOperation[],
    algorithm?: AllocationAlgorithmId
  ) => void;
  generateRandomAllocation: (options?: Partial<RandomAllocationWorkloadOptions>) => void;
  runAllocSimulation: (startAtFirstStep?: boolean) => boolean;
  allocNextStep: () => void;
  allocPrevStep: () => void;
  allocSetStep: (index: number) => void;
  allocReset: () => void;
  setAllocIsPlaying: (playing: boolean) => void;
  setAllocSpeed: (speed: MemoryPlaybackSpeed) => void;
}

function buildInitialPrState() {
  const prResult = runPageReplacement({
    algorithm: 'FIFO',
    frameCount: DEFAULT_FRAME_COUNT,
    referenceString: DEFAULT_REFERENCE_STRING,
  });
  const prComparison = comparePageReplacement(DEFAULT_FRAME_COUNT, DEFAULT_REFERENCE_STRING);
  const beladySweep = runBeladySweep(DEFAULT_REFERENCE_STRING, 7);
  return { prResult, prComparison, beladySweep };
}

function buildInitialAllocState() {
  const allocResult = runContiguousAllocation({
    algorithm: 'FIRST_FIT',
    totalMemory: DEFAULT_TOTAL_MEMORY,
    operations: DEFAULT_ALLOCATION_OPS,
  });
  const allocComparison = compareContiguousAllocation(
    DEFAULT_TOTAL_MEMORY,
    DEFAULT_ALLOCATION_OPS
  );
  return { allocResult, allocComparison };
}

const initialPr = buildInitialPrState();
const initialAlloc = buildInitialAllocState();

export const useMemoryStore = create<MemoryStoreState>((set, get) => ({
  activeTab: 'page-replacement',
  activeScenarioName: null,

  prAlgorithm: 'FIFO',
  frameCount: DEFAULT_FRAME_COUNT,
  referenceInput: DEFAULT_REFERENCE_STRING.join(', '),
  referenceString: [...DEFAULT_REFERENCE_STRING],
  prResult: initialPr.prResult,
  prComparison: initialPr.prComparison,
  beladySweep: initialPr.beladySweep,
  prStepIndex: initialPr.prResult.steps.length - 1,
  prIsPlaying: false,
  prSpeed: 1,
  prError: null,

  allocAlgorithm: 'FIRST_FIT',
  totalMemory: DEFAULT_TOTAL_MEMORY,
  operations: DEFAULT_ALLOCATION_OPS.map((op) => ({ ...op })),
  allocResult: initialAlloc.allocResult,
  allocComparison: initialAlloc.allocComparison,
  allocStepIndex: initialAlloc.allocResult.steps.length - 1,
  allocIsPlaying: false,
  allocSpeed: 1,
  allocError: null,

  setActiveTab: (tab) => set({ activeTab: tab, prIsPlaying: false, allocIsPlaying: false }),

  setPrAlgorithm: (algo) => {
    set({ prAlgorithm: algo, prIsPlaying: false, prError: null });
    get().runPrSimulation(false);
  },

  setFrameCount: (frames) => {
    set({ frameCount: frames, prIsPlaying: false, prError: null });
    get().runPrSimulation(false);
  },

  setReferenceInput: (raw) => set({ referenceInput: raw, prError: null }),

  loadPageReplacementPreset: (name, frameCount, referenceString, algorithm) => {
    const refs = [...referenceString];
    set((state) => ({
      activeTab: 'page-replacement',
      activeScenarioName: name,
      frameCount,
      referenceString: refs,
      referenceInput: refs.join(', '),
      prAlgorithm: algorithm ?? state.prAlgorithm,
      prIsPlaying: false,
      prError: null,
    }));
    get().runPrSimulation(false);
  },

  generateRandomReferences: (options) => {
    const refs = generateRandomReferenceString(options);
    set({
      referenceString: refs,
      referenceInput: refs.join(', '),
      activeScenarioName: null,
      prIsPlaying: false,
      prError: null,
    });
    get().runPrSimulation(false);
  },

  runPrSimulation: (startAtFirstStep = false) => {
    const state = get();
    const parsed = parseReferenceString(state.referenceInput);
    if (parsed.errors.length > 0) {
      set({ prError: parsed.errors[0]!.message, prIsPlaying: false });
      return false;
    }

    const validation = validatePageReplacementInput({
      algorithm: state.prAlgorithm,
      frameCount: state.frameCount,
      referenceString: parsed.pages,
    });
    if (!validation.valid) {
      set({ prError: validation.errors[0]!.message, prIsPlaying: false });
      return false;
    }

    const prResult = runPageReplacement({
      algorithm: state.prAlgorithm,
      frameCount: state.frameCount,
      referenceString: parsed.pages,
    });
    const prComparison = comparePageReplacement(state.frameCount, parsed.pages);
    const beladySweep = runBeladySweep(parsed.pages, Math.max(7, state.frameCount));

    set({
      referenceString: parsed.pages,
      prResult,
      prComparison,
      beladySweep,
      prStepIndex: startAtFirstStep ? 0 : Math.max(0, prResult.steps.length - 1),
      prIsPlaying: false,
      prError: null,
    });
    return true;
  },

  prNextStep: () =>
    set((state) => {
      if (!state.prResult) return state;
      const max = state.prResult.steps.length - 1;
      const next = Math.min(max, state.prStepIndex + 1);
      return {
        prStepIndex: next,
        prIsPlaying: next >= max ? false : state.prIsPlaying,
      };
    }),

  prPrevStep: () =>
    set((state) => ({
      prStepIndex: Math.max(0, state.prStepIndex - 1),
      prIsPlaying: false,
    })),

  prSetStep: (index) =>
    set((state) => {
      if (!state.prResult) return state;
      const clamped = Math.max(0, Math.min(state.prResult.steps.length - 1, index));
      return { prStepIndex: clamped, prIsPlaying: false };
    }),

  prReset: () => set({ prStepIndex: 0, prIsPlaying: false }),
  setPrIsPlaying: (playing) => set({ prIsPlaying: playing }),
  setPrSpeed: (speed) => set({ prSpeed: speed }),

  // Contiguous Allocation Actions
  setAllocAlgorithm: (algo) => {
    set({ allocAlgorithm: algo, allocIsPlaying: false, allocError: null });
    get().runAllocSimulation(false);
  },

  setTotalMemory: (size) => {
    set({ totalMemory: size, allocIsPlaying: false, allocError: null });
    get().runAllocSimulation(false);
  },

  addAllocationOperation: (op) => {
    const state = get();
    const id = `op-${Date.now()}-${state.operations.length + 1}`;
    const newOp: AllocationOperation =
      op.type === 'ALLOCATE'
        ? {
            ...op,
            id,
            pid: op.pid.trim(),
            color: op.color ?? getProcessColor(state.operations.length),
          }
        : op.type === 'DEALLOCATE'
          ? { ...op, id, pid: op.pid.trim() }
          : { id, type: 'COMPACT' };

    set({
      operations: [...state.operations, newOp],
      activeScenarioName: null,
      allocIsPlaying: false,
      allocError: null,
    });
    get().runAllocSimulation(false);
  },

  removeAllocationOperation: (id) => {
    const nextOps = get().operations.filter((op) => op.id !== id);
    set({
      operations: nextOps,
      activeScenarioName: null,
      allocIsPlaying: false,
      allocError: null,
    });
    if (nextOps.length > 0) {
      get().runAllocSimulation(false);
    } else {
      set({ allocResult: null, allocComparison: null, allocStepIndex: 0 });
    }
  },

  triggerCompactionOp: () => {
    get().addAllocationOperation({ type: 'COMPACT' });
  },

  loadAllocationPreset: (name, totalMemory, operations, algorithm) => {
    set((state) => ({
      activeTab: 'allocation',
      activeScenarioName: name,
      totalMemory,
      operations: operations.map((op) => ({ ...op })),
      allocAlgorithm: algorithm ?? state.allocAlgorithm,
      allocIsPlaying: false,
      allocError: null,
    }));
    get().runAllocSimulation(false);
  },

  generateRandomAllocation: (options) => {
    const generated = generateRandomAllocationWorkload({
      totalMemory: get().totalMemory,
      ...options,
    });
    set({
      totalMemory: generated.totalMemory,
      operations: generated.operations,
      activeScenarioName: null,
      allocIsPlaying: false,
      allocError: null,
    });
    get().runAllocSimulation(false);
  },

  runAllocSimulation: (startAtFirstStep = false) => {
    const state = get();
    const validation = validateContiguousAllocationInput({
      algorithm: state.allocAlgorithm,
      totalMemory: state.totalMemory,
      operations: state.operations,
    });
    if (!validation.valid) {
      set({ allocError: validation.errors[0]!.message, allocIsPlaying: false });
      return false;
    }

    const allocResult = runContiguousAllocation({
      algorithm: state.allocAlgorithm,
      totalMemory: state.totalMemory,
      operations: state.operations,
    });
    const allocComparison = compareContiguousAllocation(
      state.totalMemory,
      state.operations
    );

    set({
      allocResult,
      allocComparison,
      allocStepIndex: startAtFirstStep ? 0 : Math.max(0, allocResult.steps.length - 1),
      allocIsPlaying: false,
      allocError: null,
    });
    return true;
  },

  allocNextStep: () =>
    set((state) => {
      if (!state.allocResult) return state;
      const max = state.allocResult.steps.length - 1;
      const next = Math.min(max, state.allocStepIndex + 1);
      return {
        allocStepIndex: next,
        allocIsPlaying: next >= max ? false : state.allocIsPlaying,
      };
    }),

  allocPrevStep: () =>
    set((state) => ({
      allocStepIndex: Math.max(0, state.allocStepIndex - 1),
      allocIsPlaying: false,
    })),

  allocSetStep: (index) =>
    set((state) => {
      if (!state.allocResult) return state;
      const clamped = Math.max(0, Math.min(state.allocResult.steps.length - 1, index));
      return { allocStepIndex: clamped, allocIsPlaying: false };
    }),

  allocReset: () => set({ allocStepIndex: 0, allocIsPlaying: false }),
  setAllocIsPlaying: (playing) => set({ allocIsPlaying: playing }),
  setAllocSpeed: (speed) => set({ allocSpeed: speed }),
}));
