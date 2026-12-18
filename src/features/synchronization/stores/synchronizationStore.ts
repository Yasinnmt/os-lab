import { create } from 'zustand';
import {
  createSyncHistory,
  pushSyncState,
  resetSyncHistory,
  stepBackSyncHistory,
  stepNextDeterministic,
  stepThread,
} from '@/core/synchronization/engine';
import {
  createDiningPhilosophersState,
  createProducerConsumerState,
  createRaceConditionState,
  createReadersWritersState,
  type DiningStrategy,
  type ReadersWritersPolicy,
} from '@/core/synchronization/problems';
import {
  type SyncHistory,
  type SyncProblemId,
  type SyncSimulationState,
} from '@/core/synchronization/types';

export type SyncPlaybackSpeed = 0.5 | 1 | 2 | 4;

interface SyncConfigState {
  raceUseMutex: boolean;
  bufferCapacity: number;
  rwPolicy: ReadersWritersPolicy;
  philosopherCount: number;
  diningStrategy: DiningStrategy;
}

interface SynchronizationStoreState extends SyncConfigState {
  activeProblem: SyncProblemId;
  activeScenarioName: string | null;
  history: SyncHistory;
  isPlaying: boolean;
  speed: SyncPlaybackSpeed;

  // Derived getter helper
  getCurrentState: () => SyncSimulationState;

  // Problem & config actions
  setActiveProblem: (problem: SyncProblemId) => void;
  setRaceUseMutex: (useMutex: boolean) => void;
  setBufferCapacity: (capacity: number) => void;
  setRwPolicy: (policy: ReadersWritersPolicy) => void;
  setPhilosopherCount: (count: number) => void;
  setDiningStrategy: (strategy: DiningStrategy) => void;
  loadSyncPreset: (
    name: string,
    problem: SyncProblemId,
    overrides?: Partial<SyncConfigState>
  ) => void;

  // Dual-mode execution actions
  nextAutoStep: () => void;
  manualStepThread: (threadId: string) => void;
  previousStep: () => void;
  reset: () => void;
  setIsPlaying: (playing: boolean) => void;
  setSpeed: (speed: SyncPlaybackSpeed) => void;
}

function buildInitialState(
  problem: SyncProblemId,
  cfg: SyncConfigState
): SyncSimulationState {
  switch (problem) {
    case 'RACE_CONDITION':
      return createRaceConditionState({ useMutex: cfg.raceUseMutex, threadCount: 2 });
    case 'PRODUCER_CONSUMER':
      return createProducerConsumerState({
        capacity: cfg.bufferCapacity,
        producers: 2,
        consumers: 2,
      });
    case 'READERS_WRITERS':
      return createReadersWritersState({ policy: cfg.rwPolicy });
    case 'DINING_PHILOSOPHERS':
      return createDiningPhilosophersState({
        philosopherCount: cfg.philosopherCount,
        strategy: cfg.diningStrategy,
      });
  }
}

const DEFAULT_CONFIG: SyncConfigState = {
  raceUseMutex: false,
  bufferCapacity: 4,
  rwPolicy: 'readers-preference',
  philosopherCount: 5,
  diningStrategy: 'naive',
};

const initialState = buildInitialState('RACE_CONDITION', DEFAULT_CONFIG);

export const useSynchronizationStore = create<SynchronizationStoreState>((set, get) => ({
  activeProblem: 'RACE_CONDITION',
  activeScenarioName: null,
  ...DEFAULT_CONFIG,
  history: createSyncHistory(initialState),
  isPlaying: false,
  speed: 1,

  getCurrentState: () => {
    const { history } = get();
    return history.states[history.currentIndex]!;
  },

  setActiveProblem: (problem) => {
    const state = get();
    const nextInit = buildInitialState(problem, state);
    set({
      activeProblem: problem,
      activeScenarioName: null,
      history: createSyncHistory(nextInit),
      isPlaying: false,
    });
  },

  setRaceUseMutex: (raceUseMutex) => {
    const state = get();
    const nextCfg = { ...state, raceUseMutex };
    set({
      raceUseMutex,
      activeScenarioName: null,
      history: createSyncHistory(buildInitialState(state.activeProblem, nextCfg)),
      isPlaying: false,
    });
  },

  setBufferCapacity: (bufferCapacity) => {
    const clamped = Math.max(2, Math.min(6, Math.floor(bufferCapacity)));
    const state = get();
    const nextCfg = { ...state, bufferCapacity: clamped };
    set({
      bufferCapacity: clamped,
      activeScenarioName: null,
      history: createSyncHistory(buildInitialState(state.activeProblem, nextCfg)),
      isPlaying: false,
    });
  },

  setRwPolicy: (rwPolicy) => {
    const state = get();
    const nextCfg = { ...state, rwPolicy };
    set({
      rwPolicy,
      activeScenarioName: null,
      history: createSyncHistory(buildInitialState(state.activeProblem, nextCfg)),
      isPlaying: false,
    });
  },

  setPhilosopherCount: (philosopherCount) => {
    const clamped = Math.max(3, Math.min(6, Math.floor(philosopherCount)));
    const state = get();
    const nextCfg = { ...state, philosopherCount: clamped };
    set({
      philosopherCount: clamped,
      activeScenarioName: null,
      history: createSyncHistory(buildInitialState(state.activeProblem, nextCfg)),
      isPlaying: false,
    });
  },

  setDiningStrategy: (diningStrategy) => {
    const state = get();
    const nextCfg = { ...state, diningStrategy };
    set({
      diningStrategy,
      activeScenarioName: null,
      history: createSyncHistory(buildInitialState(state.activeProblem, nextCfg)),
      isPlaying: false,
    });
  },

  loadSyncPreset: (name, problem, overrides = {}) => {
    const state = get();
    const nextCfg: SyncConfigState = {
      raceUseMutex: overrides.raceUseMutex ?? state.raceUseMutex,
      bufferCapacity: overrides.bufferCapacity ?? state.bufferCapacity,
      rwPolicy: overrides.rwPolicy ?? state.rwPolicy,
      philosopherCount: overrides.philosopherCount ?? state.philosopherCount,
      diningStrategy: overrides.diningStrategy ?? state.diningStrategy,
    };
    set({
      activeProblem: problem,
      activeScenarioName: name,
      ...nextCfg,
      history: createSyncHistory(buildInitialState(problem, nextCfg)),
      isPlaying: false,
    });
  },

  nextAutoStep: () =>
    set((state) => {
      const current = state.history.states[state.history.currentIndex]!;
      if (current.isComplete || current.isDeadlocked) {
        return { isPlaying: false };
      }
      const nextState = stepNextDeterministic(current);
      const nextHistory = pushSyncState(state.history, nextState);
      return {
        history: nextHistory,
        isPlaying:
          nextState.isComplete || nextState.isDeadlocked ? false : state.isPlaying,
      };
    }),

  manualStepThread: (threadId) =>
    set((state) => {
      const current = state.history.states[state.history.currentIndex]!;
      const nextState = stepThread(current, threadId, 'manual');
      return {
        history: pushSyncState(state.history, nextState),
        isPlaying: false,
      };
    }),

  previousStep: () =>
    set((state) => ({
      history: stepBackSyncHistory(state.history),
      isPlaying: false,
    })),

  reset: () =>
    set((state) => ({
      history: resetSyncHistory(state.history),
      isPlaying: false,
    })),

  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setSpeed: (speed) => set({ speed }),
}));
