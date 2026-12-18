/**
 * Core Domain Types for Deadlock Module:
 * - Banker's Algorithm (Safety & Resource Request)
 * - Resource Allocation Graph (RAG) & Single/Multi-Instance Detection
 * - Four Coffman Conditions Prevention Explorer
 * Zero React, Zustand, or DOM dependencies.
 */

export interface DeadlockValidationError {
  field: string;
  message: string;
  row?: number;
  col?: number;
}

export interface DeadlockValidationResult {
  valid: boolean;
  errors: DeadlockValidationError[];
}

// ---------------------------------------------------------------------------
// Banker's Algorithm Types (FR-18, D-14)
// ---------------------------------------------------------------------------

export interface BankersStateInput {
  processIds: readonly string[];
  resourceIds: readonly string[];
  allocation: readonly (readonly number[])[];
  max: readonly (readonly number[])[];
  available: readonly number[];
}

export interface BankersSafetyStep {
  stepIndex: number;
  candidateIndex: number | null;
  candidatePid: string | null;
  workBefore: readonly number[];
  workAfter: readonly number[];
  finish: readonly boolean[];
  safeSequence: readonly string[];
  satisfied: boolean;
  bottleneckResourceIndices: readonly number[];
  explanation: string;
}

export interface BankersSafetyResult {
  isSafe: boolean;
  safeSequence: readonly string[];
  unfinishedPids: readonly string[];
  need: readonly (readonly number[])[];
  steps: readonly BankersSafetyStep[];
  finalWork: readonly number[];
}

export type ResourceRequestOutcome =
  | 'GRANTED'
  | 'DENIED_UNSAFE'
  | 'MUST_WAIT'
  | 'EXCEEDED_NEED';

export interface ResourceRequestCheckStage {
  stage: 'NEED_CHECK' | 'AVAILABLE_CHECK' | 'SAFETY_CHECK';
  label: string;
  passed: boolean | null; // null = skipped due to earlier failure
  detail: string;
}

export interface ResourceRequestResult {
  processIndex: number;
  pid: string;
  request: readonly number[];
  outcome: ResourceRequestOutcome;
  stages: readonly ResourceRequestCheckStage[];
  tentativeState: BankersStateInput | null;
  safetyResult: BankersSafetyResult | null;
  explanation: string;
}

export interface RandomBankersOptions {
  processCount: number;
  resourceCount: number;
  maxInstances?: number;
  seed?: number;
}

// ---------------------------------------------------------------------------
// Resource Allocation Graph (RAG) & Detection Types (FR-19, D-15)
// ---------------------------------------------------------------------------

export interface RagProcessNode {
  id: string;
  label: string;
  color: string;
}

export interface RagResourceNode {
  id: string;
  label: string;
  totalInstances: number; // 1..5
}

export interface RagEdge {
  id: string;
  kind: 'request' | 'assignment'; // request: P -> R, assignment: R -> P
  processId: string;
  resourceId: string;
}

export interface RagGraphInput {
  processes: readonly RagProcessNode[];
  resources: readonly RagResourceNode[];
  edges: readonly RagEdge[];
}

export type RagDetectionStatus =
  | 'NO_DEADLOCK'
  | 'CYCLE_WITHOUT_DEADLOCK'
  | 'DEADLOCK';

export interface RagDetectionStep {
  stepIndex: number;
  work: readonly number[];
  finish: readonly boolean[];
  reducedProcessId: string | null;
  explanation: string;
}

export interface RagDetectionResult {
  mode: 'single-instance' | 'multi-instance';
  status: RagDetectionStatus;
  hasCycle: boolean;
  cycleNodeIds: readonly string[];
  cycleEdgeIds: readonly string[];
  deadlockedProcessIds: readonly string[];
  availableVector: readonly number[];
  allocationMatrix: readonly (readonly number[])[];
  requestMatrix: readonly (readonly number[])[];
  steps: readonly RagDetectionStep[];
  explanation: string;
}

// ---------------------------------------------------------------------------
// Four Coffman Conditions Prevention Explorer Types (FR-20)
// ---------------------------------------------------------------------------

export type CoffmanConditionId =
  | 'MUTUAL_EXCLUSION'
  | 'HOLD_AND_WAIT'
  | 'NO_PREEMPTION'
  | 'CIRCULAR_WAIT';

export interface CoffmanPreventionConfig {
  breakMutualExclusion: boolean;
  breakHoldAndWait: boolean;
  breakNoPreemption: boolean;
  breakCircularWait: boolean;
}

export interface CoffmanConditionMetadata {
  id: CoffmanConditionId;
  name: string;
  strategyName: string;
  howItBreaks: string;
  tradeOff: string;
}

export interface CoffmanTraceStep {
  stepIndex: number;
  actor: string;
  action: string;
  heldResources: Record<string, readonly string[]>;
  waitingOn: Record<string, string | null>;
  status: 'progress' | 'blocked' | 'preempted' | 'completed' | 'deadlock';
  explanation: string;
}

export interface CoffmanSimulationResult {
  config: CoffmanPreventionConfig;
  brokenConditions: readonly CoffmanConditionId[];
  deadlocked: boolean;
  steps: readonly CoffmanTraceStep[];
  summary: string;
}
