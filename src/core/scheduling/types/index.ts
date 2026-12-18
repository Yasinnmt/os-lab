export * from './colors';

export type SchedulingAlgorithmId = 'FCFS' | 'SPN' | 'HRRN' | 'RR' | 'SRTF';

export type SchedulingClassification = 'non-preemptive' | 'preemptive';

export interface AlgorithmMetadata {
  id: SchedulingAlgorithmId;
  name: string;
  fullName: string;
  classification: SchedulingClassification;
  shortPrinciple: string;
  requiresQuantum: boolean;
}

export const DEFAULT_QUANTUM = 2;
export const DEFAULT_CONTEXT_SWITCH_OVERHEAD = 0;

export const ALGORITHM_METADATA: Record<SchedulingAlgorithmId, AlgorithmMetadata> = {
  FCFS: {
    id: 'FCFS',
    name: 'FCFS',
    fullName: 'First Come First Served',
    classification: 'non-preemptive',
    shortPrinciple: 'Executes processes strictly in arrival order.',
    requiresQuantum: false,
  },
  SPN: {
    id: 'SPN',
    name: 'SPN',
    fullName: 'Shortest Process Next',
    classification: 'non-preemptive',
    shortPrinciple: 'Selects the ready process with the smallest original burst time.',
    requiresQuantum: false,
  },
  HRRN: {
    id: 'HRRN',
    name: 'HRRN',
    fullName: 'Highest Response Ratio Next',
    classification: 'non-preemptive',
    shortPrinciple: 'Selects the ready process with the highest (W + BT) / BT ratio.',
    requiresQuantum: false,
  },
  RR: {
    id: 'RR',
    name: 'RR',
    fullName: 'Round Robin',
    classification: 'preemptive',
    shortPrinciple: 'Cycles through ready processes in FIFO order using a fixed time quantum.',
    requiresQuantum: true,
  },
  SRTF: {
    id: 'SRTF',
    name: 'SRTF',
    fullName: 'Shortest Remaining Time First',
    classification: 'preemptive',
    shortPrinciple: 'Always runs the ready process with the smallest remaining burst time.',
    requiresQuantum: false,
  },
};

export const ALL_ALGORITHMS: readonly SchedulingAlgorithmId[] = [
  'FCFS',
  'SPN',
  'HRRN',
  'RR',
  'SRTF',
] as const;

export interface ProcessInput {
  readonly pid: string;
  readonly arrivalTime: number;
  readonly burstTime: number;
  readonly color: string;
}

export type ProcessStateStatus = 'new' | 'ready' | 'running' | 'completed';

export interface ProcessRuntimeState {
  readonly pid: string;
  readonly arrivalTime: number;
  readonly burstTime: number;
  readonly color: string;
  readonly remainingTime: number;
  readonly state: ProcessStateStatus;
  readonly firstStartTime: number | null;
  readonly completionTime: number | null;
  readonly waitingTime: number;
  readonly responseRatio?: number;
}

export interface SchedulingConfig {
  readonly algorithm: SchedulingAlgorithmId;
  readonly quantum: number;
  readonly contextSwitchOverhead: number;
}

export type SegmentKind = 'process' | 'idle' | 'context-switch';

export interface ExecutionSegment {
  readonly id: string;
  readonly kind: SegmentKind;
  readonly pid: string | null;
  readonly startTime: number;
  readonly endTime: number;
  readonly duration: number;
  readonly color: string;
  readonly fromPid?: string | null;
  readonly toPid?: string | null;
}

export type SimulationEventType =
  | 'PROCESS_ARRIVED'
  | 'PROCESS_STARTED'
  | 'PROCESS_RESUMED'
  | 'PROCESS_PREEMPTED'
  | 'QUANTUM_EXPIRED'
  | 'PROCESS_COMPLETED'
  | 'CONTEXT_SWITCH_STARTED'
  | 'CONTEXT_SWITCH_COMPLETED'
  | 'CPU_IDLE'
  | 'SIMULATION_COMPLETED';

export interface SimulationEvent {
  readonly id: string;
  readonly time: number;
  readonly type: SimulationEventType;
  readonly pid: string | null;
  readonly message: string;
  readonly reason?: string;
  readonly details?: Readonly<Record<string, string | number>>;
}

export interface CandidateEvaluation {
  readonly pid: string;
  readonly arrivalTime: number;
  readonly burstTime: number;
  readonly remainingTime: number;
  readonly waitingTime: number;
  readonly responseRatio?: number;
}

export interface DecisionExplanation {
  readonly time: number;
  readonly algorithm: SchedulingAlgorithmId;
  readonly selectedPid: string | null;
  readonly summary: string;
  readonly candidates?: readonly CandidateEvaluation[];
}

export interface SimulationStepSnapshot {
  readonly stepIndex: number;
  readonly time: number;
  readonly runningPid: string | null;
  readonly readyQueue: readonly string[];
  readonly processes: readonly ProcessRuntimeState[];
  readonly segments: readonly ExecutionSegment[];
  readonly events: readonly SimulationEvent[];
  readonly latestEvents: readonly SimulationEvent[];
  readonly explanation: DecisionExplanation | null;
  readonly isComplete: boolean;
}

export interface SimulationResult {
  readonly algorithm: SchedulingAlgorithmId;
  readonly config: SchedulingConfig;
  readonly inputProcesses: readonly ProcessInput[];
  readonly segments: readonly ExecutionSegment[];
  readonly events: readonly SimulationEvent[];
  readonly snapshots: readonly SimulationStepSnapshot[];
  readonly finalProcesses: readonly ProcessRuntimeState[];
  readonly totalDuration: number;
  readonly contextSwitchCount: number;
  readonly isComplete: boolean;
}

export interface ProcessMetrics {
  readonly pid: string;
  readonly color: string;
  readonly arrivalTime: number;
  readonly burstTime: number;
  readonly firstStartTime: number;
  readonly completionTime: number;
  readonly turnaroundTime: number;
  readonly waitingTime: number;
  readonly responseTime: number;
}

export interface SystemMetrics {
  readonly averageWaitingTime: number;
  readonly averageTurnaroundTime: number;
  readonly averageResponseTime: number;
  readonly cpuUtilization: number;
  readonly throughput: number;
  readonly contextSwitchCount: number;
  readonly totalDuration: number;
  readonly totalBusyTime: number;
  readonly totalIdleTime: number;
  readonly totalContextSwitchTime: number;
}

export interface AlgorithmComparisonEntry {
  readonly algorithm: SchedulingAlgorithmId;
  readonly result: SimulationResult;
  readonly processMetrics: readonly ProcessMetrics[];
  readonly systemMetrics: SystemMetrics;
}

export interface ValidationError {
  readonly field: string;
  readonly message: string;
  readonly pid?: string;
  readonly index?: number;
}

export interface ValidationResult {
  readonly valid: boolean;
  readonly errors: readonly ValidationError[];
}

export interface PresetScenario {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly learningObjective: string;
  readonly recommendedAlgorithms: readonly SchedulingAlgorithmId[];
  readonly defaultConfig?: Partial<SchedulingConfig>;
  readonly processes: readonly ProcessInput[];
}

export interface RandomDatasetOptions {
  readonly processCount: number;
  readonly minArrivalTime: number;
  readonly maxArrivalTime: number;
  readonly minBurstTime: number;
  readonly maxBurstTime: number;
  readonly seed?: number;
}
