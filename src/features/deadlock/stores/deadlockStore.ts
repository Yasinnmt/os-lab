import { create } from 'zustand';
import {
  evaluateResourceRequest,
  generateRandomBankersState,
  runBankersSafety,
  validateBankersState,
} from '@/core/deadlock/bankers';
import {
  DEFAULT_COFFMAN_CONFIG,
  simulateCoffmanPrevention,
} from '@/core/deadlock/coffman';
import { detectRagDeadlock, validateRagGraph } from '@/core/deadlock/rag';
import {
  type BankersSafetyResult,
  type BankersStateInput,
  type CoffmanPreventionConfig,
  type CoffmanSimulationResult,
  type RagDetectionResult,
  type RagEdge,
  type RagGraphInput,
  type ResourceRequestResult,
} from '@/core/deadlock/types';
import { getProcessColor } from '@/core/scheduling/types/colors';

export type DeadlockLabTab = 'bankers' | 'rag' | 'coffman';
export type DeadlockPlaybackSpeed = 0.5 | 1 | 2 | 4;

export const CLASSIC_SILBERSCHATZ_BANKERS: BankersStateInput = {
  processIds: ['P0', 'P1', 'P2', 'P3', 'P4'],
  resourceIds: ['A', 'B', 'C'],
  allocation: [
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2],
  ],
  max: [
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [2, 2, 2],
    [4, 3, 3],
  ],
  available: [3, 3, 2],
};

export const CLASSIC_SINGLE_INSTANCE_RAG: RagGraphInput = {
  processes: [
    { id: 'P1', label: 'P1', color: getProcessColor(0) },
    { id: 'P2', label: 'P2', color: getProcessColor(1) },
    { id: 'P3', label: 'P3', color: getProcessColor(2) },
  ],
  resources: [
    { id: 'R1', label: 'R1', totalInstances: 1 },
    { id: 'R2', label: 'R2', totalInstances: 1 },
    { id: 'R3', label: 'R3', totalInstances: 1 },
  ],
  edges: [
    { id: 'e1', kind: 'assignment', processId: 'P1', resourceId: 'R1' },
    { id: 'e2', kind: 'request', processId: 'P1', resourceId: 'R2' },
    { id: 'e3', kind: 'assignment', processId: 'P2', resourceId: 'R2' },
    { id: 'e4', kind: 'request', processId: 'P2', resourceId: 'R3' },
    { id: 'e5', kind: 'assignment', processId: 'P3', resourceId: 'R3' },
    { id: 'e6', kind: 'request', processId: 'P3', resourceId: 'R1' },
  ],
};

export const CLASSIC_MULTI_SAFE_CYCLE_RAG: RagGraphInput = {
  processes: [
    { id: 'P1', label: 'P1', color: getProcessColor(0) },
    { id: 'P2', label: 'P2', color: getProcessColor(1) },
    { id: 'P3', label: 'P3', color: getProcessColor(2) },
    { id: 'P4', label: 'P4', color: getProcessColor(3) },
  ],
  resources: [
    { id: 'R1', label: 'R1', totalInstances: 2 },
    { id: 'R2', label: 'R2', totalInstances: 2 },
  ],
  edges: [
    { id: 'e1', kind: 'assignment', processId: 'P1', resourceId: 'R1' },
    { id: 'e2', kind: 'assignment', processId: 'P2', resourceId: 'R1' },
    { id: 'e3', kind: 'request', processId: 'P1', resourceId: 'R2' },
    { id: 'e4', kind: 'assignment', processId: 'P3', resourceId: 'R2' },
    { id: 'e5', kind: 'assignment', processId: 'P4', resourceId: 'R2' },
    { id: 'e6', kind: 'request', processId: 'P3', resourceId: 'R1' },
  ],
};

function cloneBankers(s: BankersStateInput): BankersStateInput {
  return {
    processIds: [...s.processIds],
    resourceIds: [...s.resourceIds],
    allocation: s.allocation.map((r) => [...r]),
    max: s.max.map((r) => [...r]),
    available: [...s.available],
  };
}

function cloneRag(g: RagGraphInput): RagGraphInput {
  return {
    processes: g.processes.map((p) => ({ ...p })),
    resources: g.resources.map((r) => ({ ...r })),
    edges: g.edges.map((e) => ({ ...e })),
  };
}

interface DeadlockStoreState {
  activeTab: DeadlockLabTab;
  activeScenarioName: string | null;

  // Banker's state
  bankersState: BankersStateInput;
  safetyResult: BankersSafetyResult | null;
  safetyStepIndex: number;
  safetyIsPlaying: boolean;
  safetySpeed: DeadlockPlaybackSpeed;
  bankersError: string | null;
  requestProcessIndex: number;
  requestVector: number[];
  requestResult: ResourceRequestResult | null;

  // RAG state
  ragGraph: RagGraphInput;
  ragDetection: RagDetectionResult | null;
  ragStepIndex: number;
  ragError: string | null;

  // Coffman state
  coffmanConfig: CoffmanPreventionConfig;
  coffmanResult: CoffmanSimulationResult;
  coffmanStepIndex: number;

  // Actions
  setActiveTab: (tab: DeadlockLabTab) => void;

  // Banker's actions
  setBankersCell: (matrix: 'allocation' | 'max', row: number, col: number, value: number) => void;
  setBankersAvailable: (col: number, value: number) => void;
  resizeBankers: (processCount: number, resourceCount: number) => void;
  loadBankersPreset: (name: string, state: BankersStateInput) => void;
  generateRandomBankers: () => void;
  runSafetyCheck: (startAtFirstStep?: boolean) => boolean;
  safetyNextStep: () => void;
  safetyPrevStep: () => void;
  safetyReset: () => void;
  setSafetyIsPlaying: (playing: boolean) => void;
  setSafetySpeed: (speed: DeadlockPlaybackSpeed) => void;
  setRequestProcessIndex: (index: number) => void;
  setRequestVectorValue: (col: number, value: number) => void;
  submitResourceRequest: () => void;
  applyGrantedRequest: () => void;

  // RAG actions
  loadRagPreset: (name: string, graph: RagGraphInput) => void;
  addRagProcess: () => void;
  removeRagProcess: (id: string) => void;
  addRagResource: (instances?: number) => void;
  removeRagResource: (id: string) => void;
  setRagResourceInstances: (id: string, instances: number) => void;
  addRagEdge: (kind: 'request' | 'assignment', processId: string, resourceId: string) => void;
  removeRagEdge: (edgeId: string) => void;
  ragNextStep: () => void;
  ragPrevStep: () => void;
  ragReset: () => void;

  // Coffman actions
  toggleCoffmanCondition: (key: keyof CoffmanPreventionConfig) => void;
  loadCoffmanPreset: (name: string, config: CoffmanPreventionConfig) => void;
  coffmanNextStep: () => void;
  coffmanPrevStep: () => void;
  coffmanReset: () => void;
}

const initialSafety = runBankersSafety(CLASSIC_SILBERSCHATZ_BANKERS);
const initialRagDetection = detectRagDeadlock(CLASSIC_SINGLE_INSTANCE_RAG);
const initialCoffman = simulateCoffmanPrevention(DEFAULT_COFFMAN_CONFIG);

export const useDeadlockStore = create<DeadlockStoreState>((set, get) => ({
  activeTab: 'bankers',
  activeScenarioName: null,

  bankersState: cloneBankers(CLASSIC_SILBERSCHATZ_BANKERS),
  safetyResult: initialSafety,
  safetyStepIndex: Math.max(0, initialSafety.steps.length - 1),
  safetyIsPlaying: false,
  safetySpeed: 1,
  bankersError: null,
  requestProcessIndex: 1,
  requestVector: [1, 0, 2],
  requestResult: null,

  ragGraph: cloneRag(CLASSIC_SINGLE_INSTANCE_RAG),
  ragDetection: initialRagDetection,
  ragStepIndex: Math.max(0, initialRagDetection.steps.length - 1),
  ragError: null,

  coffmanConfig: { ...DEFAULT_COFFMAN_CONFIG },
  coffmanResult: initialCoffman,
  coffmanStepIndex: initialCoffman.steps.length - 1,

  setActiveTab: (tab) => set({ activeTab: tab, safetyIsPlaying: false }),

  setBankersCell: (matrix, row, col, value) => {
    const safeVal = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
    const prev = get().bankersState;
    const next = cloneBankers(prev);
    const target = matrix === 'allocation' ? next.allocation : next.max;
    (target[row] as number[])[col] = safeVal;

    const validation = validateBankersState(next);
    if (!validation.valid) {
      set({
        bankersState: next,
        safetyResult: null,
        requestResult: null,
        bankersError: validation.errors[0]!.message,
        safetyIsPlaying: false,
      });
      return;
    }

    const safetyResult = runBankersSafety(next);
    set({
      bankersState: next,
      safetyResult,
      safetyStepIndex: Math.max(0, safetyResult.steps.length - 1),
      requestResult: null,
      bankersError: null,
      activeScenarioName: null,
      safetyIsPlaying: false,
    });
  },

  setBankersAvailable: (col, value) => {
    const safeVal = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
    const next = cloneBankers(get().bankersState);
    (next.available as number[])[col] = safeVal;

    const validation = validateBankersState(next);
    if (!validation.valid) {
      set({
        bankersState: next,
        safetyResult: null,
        requestResult: null,
        bankersError: validation.errors[0]!.message,
        safetyIsPlaying: false,
      });
      return;
    }

    const safetyResult = runBankersSafety(next);
    set({
      bankersState: next,
      safetyResult,
      safetyStepIndex: Math.max(0, safetyResult.steps.length - 1),
      requestResult: null,
      bankersError: null,
      activeScenarioName: null,
      safetyIsPlaying: false,
    });
  },

  resizeBankers: (processCount, resourceCount) => {
    const pCount = Math.max(1, Math.min(8, Math.floor(processCount)));
    const rCount = Math.max(1, Math.min(5, Math.floor(resourceCount)));
    const prev = get().bankersState;

    const processIds = Array.from({ length: pCount }, (_, i) => `P${i}`);
    const resourceIds = Array.from({ length: rCount }, (_, j) => String.fromCharCode(65 + j));
    const allocation = Array.from({ length: pCount }, (_, i) =>
      Array.from({ length: rCount }, (_, j) => prev.allocation[i]?.[j] ?? 0)
    );
    const max = Array.from({ length: pCount }, (_, i) =>
      Array.from({ length: rCount }, (_, j) =>
        Math.max(allocation[i]![j]!, prev.max[i]?.[j] ?? 2)
      )
    );
    const available = Array.from({ length: rCount }, (_, j) => prev.available[j] ?? 2);

    const next: BankersStateInput = { processIds, resourceIds, allocation, max, available };
    const safetyResult = runBankersSafety(next);

    set({
      bankersState: next,
      safetyResult,
      safetyStepIndex: Math.max(0, safetyResult.steps.length - 1),
      requestProcessIndex: Math.min(get().requestProcessIndex, pCount - 1),
      requestVector: Array.from({ length: rCount }, () => 0),
      requestResult: null,
      bankersError: null,
      activeScenarioName: null,
      safetyIsPlaying: false,
    });
  },

  loadBankersPreset: (name, state) => {
    const copy = cloneBankers(state);
    const safetyResult = runBankersSafety(copy);
    set({
      activeTab: 'bankers',
      activeScenarioName: name,
      bankersState: copy,
      safetyResult,
      safetyStepIndex: Math.max(0, safetyResult.steps.length - 1),
      requestProcessIndex: 0,
      requestVector: copy.resourceIds.map(() => 0),
      requestResult: null,
      bankersError: null,
      safetyIsPlaying: false,
    });
  },

  generateRandomBankers: () => {
    const prev = get().bankersState;
    const generated = generateRandomBankersState({
      processCount: prev.processIds.length,
      resourceCount: prev.resourceIds.length,
    });
    const safetyResult = runBankersSafety(generated);
    set({
      bankersState: generated,
      safetyResult,
      safetyStepIndex: Math.max(0, safetyResult.steps.length - 1),
      requestProcessIndex: 0,
      requestVector: generated.resourceIds.map(() => 0),
      requestResult: null,
      bankersError: null,
      activeScenarioName: null,
      safetyIsPlaying: false,
    });
  },

  runSafetyCheck: (startAtFirstStep = false) => {
    const state = get().bankersState;
    const validation = validateBankersState(state);
    if (!validation.valid) {
      set({ bankersError: validation.errors[0]!.message, safetyIsPlaying: false });
      return false;
    }
    const safetyResult = runBankersSafety(state);
    set({
      safetyResult,
      safetyStepIndex: startAtFirstStep ? 0 : Math.max(0, safetyResult.steps.length - 1),
      safetyIsPlaying: false,
      bankersError: null,
    });
    return true;
  },

  safetyNextStep: () =>
    set((state) => {
      if (!state.safetyResult) return state;
      const max = Math.max(0, state.safetyResult.steps.length - 1);
      const next = Math.min(max, state.safetyStepIndex + 1);
      return {
        safetyStepIndex: next,
        safetyIsPlaying: next >= max ? false : state.safetyIsPlaying,
      };
    }),

  safetyPrevStep: () =>
    set((state) => ({
      safetyStepIndex: Math.max(0, state.safetyStepIndex - 1),
      safetyIsPlaying: false,
    })),

  safetyReset: () => set({ safetyStepIndex: 0, safetyIsPlaying: false }),
  setSafetyIsPlaying: (playing) => set({ safetyIsPlaying: playing }),
  setSafetySpeed: (speed) => set({ safetySpeed: speed }),

  setRequestProcessIndex: (index) =>
    set({ requestProcessIndex: index, requestResult: null }),

  setRequestVectorValue: (col, value) =>
    set((state) => {
      const next = [...state.requestVector];
      next[col] = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
      return { requestVector: next, requestResult: null };
    }),

  submitResourceRequest: () => {
    const state = get();
    const validation = validateBankersState(state.bankersState);
    if (!validation.valid) {
      set({ bankersError: validation.errors[0]!.message });
      return;
    }
    const requestResult = evaluateResourceRequest(
      state.bankersState,
      state.requestProcessIndex,
      state.requestVector
    );
    set({ requestResult, bankersError: null });
  },

  applyGrantedRequest: () => {
    const req = get().requestResult;
    if (!req || req.outcome !== 'GRANTED' || !req.tentativeState || !req.safetyResult) {
      return;
    }
    set({
      bankersState: cloneBankers(req.tentativeState),
      safetyResult: req.safetyResult,
      safetyStepIndex: Math.max(0, req.safetyResult.steps.length - 1),
      requestResult: null,
      activeScenarioName: null,
    });
  },

  // RAG actions
  loadRagPreset: (name, graph) => {
    const copy = cloneRag(graph);
    const detection = detectRagDeadlock(copy);
    set({
      activeTab: 'rag',
      activeScenarioName: name,
      ragGraph: copy,
      ragDetection: detection,
      ragStepIndex: Math.max(0, detection.steps.length - 1),
      ragError: null,
    });
  },

  addRagProcess: () => {
    const prev = get().ragGraph;
    if (prev.processes.length >= 6) return;
    const nextNum =
      prev.processes.reduce(
        (max, p) => Math.max(max, Number.parseInt(p.id.replace(/\D/g, ''), 10) || 0),
        0
      ) + 1;
    const id = `P${nextNum}`;
    const next: RagGraphInput = {
      ...cloneRag(prev),
      processes: [
        ...prev.processes,
        { id, label: id, color: getProcessColor(nextNum - 1) },
      ],
    };
    const detection = detectRagDeadlock(next);
    set({
      ragGraph: next,
      ragDetection: detection,
      ragStepIndex: Math.max(0, detection.steps.length - 1),
      ragError: null,
      activeScenarioName: null,
    });
  },

  removeRagProcess: (id) => {
    const prev = get().ragGraph;
    if (prev.processes.length <= 1) return;
    const next: RagGraphInput = {
      processes: prev.processes.filter((p) => p.id !== id),
      resources: prev.resources.map((r) => ({ ...r })),
      edges: prev.edges.filter((e) => e.processId !== id),
    };
    const detection = detectRagDeadlock(next);
    set({
      ragGraph: next,
      ragDetection: detection,
      ragStepIndex: Math.max(0, detection.steps.length - 1),
      ragError: null,
      activeScenarioName: null,
    });
  },

  addRagResource: (instances = 1) => {
    const prev = get().ragGraph;
    if (prev.resources.length >= 5) return;
    const nextNum =
      prev.resources.reduce(
        (max, r) => Math.max(max, Number.parseInt(r.id.replace(/\D/g, ''), 10) || 0),
        0
      ) + 1;
    const id = `R${nextNum}`;
    const next: RagGraphInput = {
      ...cloneRag(prev),
      resources: [
        ...prev.resources,
        { id, label: id, totalInstances: Math.max(1, Math.min(5, instances)) },
      ],
    };
    const detection = detectRagDeadlock(next);
    set({
      ragGraph: next,
      ragDetection: detection,
      ragStepIndex: Math.max(0, detection.steps.length - 1),
      ragError: null,
      activeScenarioName: null,
    });
  },

  removeRagResource: (id) => {
    const prev = get().ragGraph;
    if (prev.resources.length <= 1) return;
    const next: RagGraphInput = {
      processes: prev.processes.map((p) => ({ ...p })),
      resources: prev.resources.filter((r) => r.id !== id),
      edges: prev.edges.filter((e) => e.resourceId !== id),
    };
    const detection = detectRagDeadlock(next);
    set({
      ragGraph: next,
      ragDetection: detection,
      ragStepIndex: Math.max(0, detection.steps.length - 1),
      ragError: null,
      activeScenarioName: null,
    });
  },

  setRagResourceInstances: (id, instances) => {
    const prev = get().ragGraph;
    const clamped = Math.max(1, Math.min(5, Math.floor(instances)));
    const next: RagGraphInput = {
      processes: prev.processes.map((p) => ({ ...p })),
      resources: prev.resources.map((r) =>
        r.id === id ? { ...r, totalInstances: clamped } : { ...r }
      ),
      edges: prev.edges.map((e) => ({ ...e })),
    };
    const validation = validateRagGraph(next);
    if (!validation.valid) {
      set({ ragError: validation.errors[0]!.message });
      return;
    }
    const detection = detectRagDeadlock(next);
    set({
      ragGraph: next,
      ragDetection: detection,
      ragStepIndex: Math.max(0, detection.steps.length - 1),
      ragError: null,
      activeScenarioName: null,
    });
  },

  addRagEdge: (kind, processId, resourceId) => {
    const prev = get().ragGraph;
    const newEdge: RagEdge = {
      id: `e-${Date.now()}-${prev.edges.length + 1}`,
      kind,
      processId,
      resourceId,
    };
    const next: RagGraphInput = {
      ...cloneRag(prev),
      edges: [...prev.edges, newEdge],
    };
    const validation = validateRagGraph(next);
    if (!validation.valid) {
      set({ ragError: validation.errors[0]!.message });
      return;
    }
    const detection = detectRagDeadlock(next);
    set({
      ragGraph: next,
      ragDetection: detection,
      ragStepIndex: Math.max(0, detection.steps.length - 1),
      ragError: null,
      activeScenarioName: null,
    });
  },

  removeRagEdge: (edgeId) => {
    const prev = get().ragGraph;
    const next: RagGraphInput = {
      ...cloneRag(prev),
      edges: prev.edges.filter((e) => e.id !== edgeId),
    };
    const detection = detectRagDeadlock(next);
    set({
      ragGraph: next,
      ragDetection: detection,
      ragStepIndex: Math.max(0, detection.steps.length - 1),
      ragError: null,
      activeScenarioName: null,
    });
  },

  ragNextStep: () =>
    set((state) => {
      if (!state.ragDetection) return state;
      return {
        ragStepIndex: Math.min(state.ragDetection.steps.length - 1, state.ragStepIndex + 1),
      };
    }),

  ragPrevStep: () =>
    set((state) => ({ ragStepIndex: Math.max(0, state.ragStepIndex - 1) })),

  ragReset: () => set({ ragStepIndex: 0 }),

  // Coffman actions
  toggleCoffmanCondition: (key) => {
    const nextConfig: CoffmanPreventionConfig = {
      ...get().coffmanConfig,
      [key]: !get().coffmanConfig[key],
    };
    const coffmanResult = simulateCoffmanPrevention(nextConfig);
    set({
      coffmanConfig: nextConfig,
      coffmanResult,
      coffmanStepIndex: coffmanResult.steps.length - 1,
      activeScenarioName: null,
    });
  },

  loadCoffmanPreset: (name, config) => {
    const coffmanResult = simulateCoffmanPrevention(config);
    set({
      activeTab: 'coffman',
      activeScenarioName: name,
      coffmanConfig: { ...config },
      coffmanResult,
      coffmanStepIndex: coffmanResult.steps.length - 1,
    });
  },

  coffmanNextStep: () =>
    set((state) => ({
      coffmanStepIndex: Math.min(state.coffmanResult.steps.length - 1, state.coffmanStepIndex + 1),
    })),

  coffmanPrevStep: () =>
    set((state) => ({ coffmanStepIndex: Math.max(0, state.coffmanStepIndex - 1) })),

  coffmanReset: () => set({ coffmanStepIndex: 0 }),
}));
