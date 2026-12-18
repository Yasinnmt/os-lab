import { create } from 'zustand';
import { generateRandomDataset } from '@/core/datasets/random';
import {
  clampStepIndex,
  getInitialStepIndex,
  getLastStepIndex,
  getNextStepIndex,
  getPreviousStepIndex,
  runSimulation,
} from '@/core/scheduling/engine';
import {
  DEFAULT_CONTEXT_SWITCH_OVERHEAD,
  DEFAULT_QUANTUM,
  getProcessColor,
  type PresetScenario,
  type ProcessInput,
  type RandomDatasetOptions,
  type SchedulingAlgorithmId,
  type SimulationResult,
} from '@/core/scheduling/types';
import { validateSimulationInput } from '@/core/validation';
import { clonePresetProcesses, PRESET_SCENARIOS } from '@/data/presets/scenarios';

export type SimulationMode = 'full' | 'step';
export type PlaybackSpeed = 0.5 | 1 | 2 | 4;

interface SchedulingStoreState {
  // Domain State
  processes: ProcessInput[];
  algorithm: SchedulingAlgorithmId;
  quantum: number;
  contextSwitchOverhead: number;
  activeScenarioName: string | null;

  // Simulation State
  mode: SimulationMode;
  simulationResult: SimulationResult | null;
  currentStepIndex: number;
  isPlaying: boolean;
  playbackSpeed: PlaybackSpeed;
  errorMessage: string | null;

  // Domain Actions
  addProcess: (input: Omit<ProcessInput, 'color'> & { color?: string }) => void;
  updateProcess: (pid: string, updated: Partial<Omit<ProcessInput, 'color'>>) => void;
  deleteProcess: (pid: string) => void;
  setProcesses: (processes: ProcessInput[]) => void;
  loadScenario: (scenario: PresetScenario) => void;
  generateRandom: (options?: Partial<RandomDatasetOptions>) => void;
  setAlgorithm: (algorithm: SchedulingAlgorithmId) => void;
  setQuantum: (quantum: number) => void;
  setContextSwitchOverhead: (overhead: number) => void;

  // Simulation Actions
  setMode: (mode: SimulationMode) => void;
  executeSimulation: (targetMode?: SimulationMode) => boolean;
  nextStep: () => void;
  previousStep: () => void;
  setStepIndex: (index: number) => void;
  resetSimulation: () => void;
  setIsPlaying: (playing: boolean) => void;
  setPlaybackSpeed: (speed: PlaybackSpeed) => void;
  clearError: () => void;
}

const DEFAULT_SCENARIO = PRESET_SCENARIOS[0]!;

function getNextColorIndex(processes: readonly ProcessInput[]): number {
  return processes.length;
}

export const useSchedulingStore = create<SchedulingStoreState>((set, get) => ({
  processes: clonePresetProcesses(DEFAULT_SCENARIO),
  algorithm: 'FCFS',
  quantum: DEFAULT_QUANTUM,
  contextSwitchOverhead: DEFAULT_CONTEXT_SWITCH_OVERHEAD,
  activeScenarioName: DEFAULT_SCENARIO.name,

  mode: 'full',
  simulationResult: null,
  currentStepIndex: 0,
  isPlaying: false,
  playbackSpeed: 1,
  errorMessage: null,

  addProcess: (input) =>
    set((state) => ({
      processes: [
        ...state.processes,
        {
          pid: input.pid.trim(),
          arrivalTime: input.arrivalTime,
          burstTime: input.burstTime,
          color: input.color ?? getProcessColor(getNextColorIndex(state.processes)),
        },
      ],
      activeScenarioName: null,
      simulationResult: null,
      currentStepIndex: 0,
      isPlaying: false,
      errorMessage: null,
    })),

  updateProcess: (pid, updated) =>
    set((state) => ({
      processes: state.processes.map((proc) =>
        proc.pid === pid
          ? {
              ...proc,
              pid: updated.pid !== undefined ? updated.pid.trim() : proc.pid,
              arrivalTime:
                updated.arrivalTime !== undefined ? updated.arrivalTime : proc.arrivalTime,
              burstTime:
                updated.burstTime !== undefined ? updated.burstTime : proc.burstTime,
            }
          : proc
      ),
      activeScenarioName: null,
      simulationResult: null,
      currentStepIndex: 0,
      isPlaying: false,
      errorMessage: null,
    })),

  deleteProcess: (pid) =>
    set((state) => ({
      processes: state.processes.filter((proc) => proc.pid !== pid),
      activeScenarioName: null,
      simulationResult: null,
      currentStepIndex: 0,
      isPlaying: false,
      errorMessage: null,
    })),

  setProcesses: (processes) =>
    set({
      processes: processes.map((p) => ({ ...p })),
      activeScenarioName: null,
      simulationResult: null,
      currentStepIndex: 0,
      isPlaying: false,
      errorMessage: null,
    }),

  loadScenario: (scenario) =>
    set((state) => ({
      processes: clonePresetProcesses(scenario),
      algorithm: scenario.defaultConfig?.algorithm ?? state.algorithm,
      quantum: scenario.defaultConfig?.quantum ?? state.quantum,
      contextSwitchOverhead:
        scenario.defaultConfig?.contextSwitchOverhead ?? state.contextSwitchOverhead,
      activeScenarioName: scenario.name,
      simulationResult: null,
      currentStepIndex: 0,
      isPlaying: false,
      errorMessage: null,
    })),

  generateRandom: (options) => {
    const generated = generateRandomDataset(options);
    set({
      processes: generated,
      activeScenarioName: null,
      simulationResult: null,
      currentStepIndex: 0,
      isPlaying: false,
      errorMessage: null,
    });
  },

  setAlgorithm: (algorithm) =>
    set({
      algorithm,
      simulationResult: null,
      currentStepIndex: 0,
      isPlaying: false,
      errorMessage: null,
    }),

  setQuantum: (quantum) =>
    set({
      quantum,
      simulationResult: null,
      currentStepIndex: 0,
      isPlaying: false,
      errorMessage: null,
    }),

  setContextSwitchOverhead: (contextSwitchOverhead) =>
    set({
      contextSwitchOverhead,
      simulationResult: null,
      currentStepIndex: 0,
      isPlaying: false,
      errorMessage: null,
    }),

  setMode: (mode) =>
    set((state) => {
      if (!state.simulationResult) {
        return { mode, isPlaying: false };
      }
      return {
        mode,
        isPlaying: false,
        currentStepIndex:
          mode === 'full'
            ? getLastStepIndex(state.simulationResult)
            : getInitialStepIndex(),
      };
    }),

  executeSimulation: (targetMode) => {
    const state = get();
    const effectiveMode = targetMode ?? state.mode;
    const config = {
      algorithm: state.algorithm,
      quantum: state.quantum,
      contextSwitchOverhead: state.contextSwitchOverhead,
    };

    const validation = validateSimulationInput(state.processes, config);
    if (!validation.valid) {
      set({
        errorMessage: validation.errors.map((e) => e.message).join(' '),
        isPlaying: false,
      });
      return false;
    }

    try {
      const result = runSimulation(state.processes, config);
      set({
        mode: effectiveMode,
        simulationResult: result,
        currentStepIndex:
          effectiveMode === 'full'
            ? getLastStepIndex(result)
            : getInitialStepIndex(),
        isPlaying: false,
        errorMessage: null,
      });
      return true;
    } catch (err) {
      set({
        errorMessage:
          err instanceof Error ? err.message : 'Failed to execute simulation.',
        isPlaying: false,
      });
      return false;
    }
  },

  nextStep: () =>
    set((state) => {
      if (!state.simulationResult) return state;
      const next = getNextStepIndex(state.simulationResult, state.currentStepIndex);
      const isAtEnd = next >= getLastStepIndex(state.simulationResult);
      return {
        currentStepIndex: next,
        isPlaying: isAtEnd ? false : state.isPlaying,
      };
    }),

  previousStep: () =>
    set((state) => {
      if (!state.simulationResult) return state;
      return {
        currentStepIndex: getPreviousStepIndex(
          state.simulationResult,
          state.currentStepIndex
        ),
        isPlaying: false,
      };
    }),

  setStepIndex: (index) =>
    set((state) => {
      if (!state.simulationResult) return state;
      return {
        currentStepIndex: clampStepIndex(state.simulationResult, index),
        isPlaying: false,
      };
    }),

  resetSimulation: () =>
    set({
      currentStepIndex: 0,
      isPlaying: false,
    }),

  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setPlaybackSpeed: (playbackSpeed) => set({ playbackSpeed }),
  clearError: () => set({ errorMessage: null }),
}));
