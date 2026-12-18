/**
 * Core Domain Types for Process Synchronization Dual-Mode Engine (FR-21, FR-22, D-16).
 * Zero React, Zustand, or DOM dependencies.
 */

export type SyncProblemId =
  | 'RACE_CONDITION'
  | 'PRODUCER_CONSUMER'
  | 'READERS_WRITERS'
  | 'DINING_PHILOSOPHERS';

export type SyncThreadState = 'Ready' | 'Running' | 'Blocked' | 'Completed';

export type SyncInstruction =
  | { op: 'LOAD'; reg: string; sharedKey: string; label: string }
  | { op: 'ADD'; reg: string; value: number; label: string }
  | { op: 'STORE'; sharedKey: string; reg: string; label: string }
  | { op: 'LOCK'; syncId: string; label: string }
  | { op: 'UNLOCK'; syncId: string; label: string }
  | { op: 'WAIT'; syncId: string; label: string }
  | { op: 'SIGNAL'; syncId: string; label: string }
  | { op: 'ENTER_CS'; label: string }
  | { op: 'EXIT_CS'; label: string }
  | { op: 'PRODUCE'; item: string; label: string }
  | { op: 'CONSUME'; label: string }
  | { op: 'INC_VAR'; sharedKey: string; label: string }
  | { op: 'DEC_VAR'; sharedKey: string; label: string }
  | { op: 'READER_LOCK_RW'; syncId: string; label: string }
  | { op: 'READER_UNLOCK_RW'; syncId: string; label: string }
  | { op: 'READ_DOC'; label: string }
  | { op: 'WRITE_DOC'; label: string }
  | { op: 'THINK'; label: string }
  | { op: 'HUNGRY'; label: string }
  | { op: 'PICK_FORK'; forkIndex: number; label: string }
  | { op: 'EAT'; label: string }
  | { op: 'PUT_FORK'; forkIndex: number; label: string };

export interface SyncThread {
  id: string;
  label: string;
  role: string;
  color: string;
  pc: number;
  state: SyncThreadState;
  blockedOn: string | null;
  registers: Record<string, number>;
  instructions: readonly SyncInstruction[];
  inCriticalSection: boolean;
  philosopherState?: 'Thinking' | 'Hungry' | 'Eating' | 'Blocked';
  waitingSteps: number;
}

export interface SyncPrimitive {
  id: string;
  kind: 'mutex' | 'semaphore';
  value: number;
  owner: string | null;
  waitQueue: readonly string[]; // strict FIFO queue (D-16)
}

export interface BoundedBufferState {
  capacity: number;
  slots: readonly (string | null)[];
  inPtr: number;
  outPtr: number;
  count: number;
}

export interface ReadersWritersResourceState {
  activeReaders: readonly string[];
  activeWriter: string | null;
  waitingWriters: readonly string[];
  readCompletions: number;
  writeCompletions: number;
}

export interface DiningTableState {
  philosopherCount: number;
  forkOwners: readonly (string | null)[]; // null = free, else threadId
}

export type SyncAnomalyKind =
  | 'RACE_CONDITION'
  | 'MUTUAL_EXCLUSION_VIOLATION'
  | 'DEADLOCK'
  | 'STARVATION_WARNING';

export interface SyncAnomaly {
  kind: SyncAnomalyKind;
  step: number;
  message: string;
}

export interface SyncEvent {
  step: number;
  threadId: string;
  instruction: string;
  mode: 'auto' | 'manual';
  detail: string;
}

export interface SyncSimulationState {
  problemId: SyncProblemId;
  step: number;
  threads: readonly SyncThread[];
  primitives: Record<string, SyncPrimitive>;
  shared: Record<string, number>;
  expectedFinalCounter?: number;
  buffer?: BoundedBufferState;
  rwResource?: ReadersWritersResourceState;
  diningTable?: DiningTableState;
  anomalies: readonly SyncAnomaly[];
  events: readonly SyncEvent[];
  curatedSchedule: readonly string[];
  scheduleCursor: number;
  rrCursor: number;
  isComplete: boolean;
  isDeadlocked: boolean;
}

export interface SyncHistory {
  states: readonly SyncSimulationState[];
  currentIndex: number;
}
