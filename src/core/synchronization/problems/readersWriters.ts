import { getProcessColor } from '@/core/scheduling/types/colors';
import {
  type SyncInstruction,
  type SyncPrimitive,
  type SyncSimulationState,
  type SyncThread,
} from '@/core/synchronization/types';

export type ReadersWritersPolicy = 'readers-preference' | 'fair';

export interface ReadersWritersOptions {
  policy: ReadersWritersPolicy;
}

/**
 * Readers-Writers Problem:
 * - readers-preference: continuous overlapping readers hold rwMutex, starving Writer W1.
 * - fair: Turnstile FIFO semaphore prevents new readers from bypassing a waiting Writer.
 */
export function createReadersWritersState(
  options: ReadersWritersOptions
): SyncSimulationState {
  const isFair = options.policy === 'fair';

  const makeReaderInstructions = (): SyncInstruction[] => {
    const entry: SyncInstruction[] = isFair
      ? [
          { op: 'WAIT', syncId: 'turnstile', label: 'WAIT(turnstile)' },
          { op: 'SIGNAL', syncId: 'turnstile', label: 'SIGNAL(turnstile)' },
        ]
      : [];

    return [
      ...entry,
      { op: 'LOCK', syncId: 'mutex', label: 'LOCK(mutex)' },
      { op: 'INC_VAR', sharedKey: 'readCount', label: 'readCount++' },
      { op: 'READER_LOCK_RW', syncId: 'rwMutex', label: 'if(readCount==1) WAIT(rwMutex)' },
      { op: 'UNLOCK', syncId: 'mutex', label: 'UNLOCK(mutex)' },
      { op: 'READ_DOC', label: 'READ(sharedDoc)' },
      { op: 'LOCK', syncId: 'mutex', label: 'LOCK(mutex)' },
      { op: 'DEC_VAR', sharedKey: 'readCount', label: 'readCount--' },
      { op: 'READER_UNLOCK_RW', syncId: 'rwMutex', label: 'if(readCount==0) SIGNAL(rwMutex)' },
      { op: 'UNLOCK', syncId: 'mutex', label: 'UNLOCK(mutex)' },
    ];
  };

  const makeWriterInstructions = (): SyncInstruction[] =>
    isFair
      ? [
          { op: 'WAIT', syncId: 'turnstile', label: 'WAIT(turnstile)' },
          { op: 'WAIT', syncId: 'rwMutex', label: 'WAIT(rwMutex)' },
          { op: 'WRITE_DOC', label: 'WRITE(sharedDoc)' },
          { op: 'SIGNAL', syncId: 'rwMutex', label: 'SIGNAL(rwMutex)' },
          { op: 'SIGNAL', syncId: 'turnstile', label: 'SIGNAL(turnstile)' },
        ]
      : [
          { op: 'WAIT', syncId: 'rwMutex', label: 'WAIT(rwMutex)' },
          { op: 'WRITE_DOC', label: 'WRITE(sharedDoc)' },
          { op: 'SIGNAL', syncId: 'rwMutex', label: 'SIGNAL(rwMutex)' },
        ];

  const threads: SyncThread[] = [
    {
      id: 'R1',
      label: 'Reader 1',
      role: 'Reader',
      color: getProcessColor(0),
      pc: 0,
      state: 'Ready',
      blockedOn: null,
      registers: {},
      instructions: makeReaderInstructions(),
      inCriticalSection: false,
      waitingSteps: 0,
    },
    {
      id: 'W1',
      label: 'Writer 1',
      role: 'Writer',
      color: getProcessColor(4),
      pc: 0,
      state: 'Ready',
      blockedOn: null,
      registers: {},
      instructions: makeWriterInstructions(),
      inCriticalSection: false,
      waitingSteps: 0,
    },
    {
      id: 'R2',
      label: 'Reader 2',
      role: 'Reader',
      color: getProcessColor(1),
      pc: 0,
      state: 'Ready',
      blockedOn: null,
      registers: {},
      instructions: makeReaderInstructions(),
      inCriticalSection: false,
      waitingSteps: 0,
    },
    {
      id: 'R3',
      label: 'Reader 3',
      role: 'Reader',
      color: getProcessColor(2),
      pc: 0,
      state: 'Ready',
      blockedOn: null,
      registers: {},
      instructions: makeReaderInstructions(),
      inCriticalSection: false,
      waitingSteps: 0,
    },
  ];

  // Curated schedule:
  // R1 enters and acquires rwMutex -> W1 arrives and blocks -> R2 and R3 arrive.
  // In readers-preference, R2 and R3 bypass W1, causing Writer Starvation warning!
  // In fair mode, W1 holds turnstile so R2 and R3 block behind W1 until W1 finishes.
  const curatedSchedule: string[] = isFair
    ? [
        // R1 acquires turnstile, signals turnstile, locks mutex, readCount=1, locks rwMutex, unlocks mutex
        'R1', 'R1', 'R1', 'R1', 'R1', 'R1',
        // W1 acquires turnstile, blocks on rwMutex
        'W1', 'W1',
        // R2 tries turnstile -> blocks! R3 tries turnstile -> blocks!
        'R2', 'R3',
        // R1 finishes reading and signals rwMutex -> wakes W1 immediately!
        'R1', 'R1', 'R1', 'R1', 'R1',
        // W1 writes and releases rwMutex & turnstile -> wakes R2, R3
        'W1', 'W1', 'W1',
      ]
    : [
        // R1 enters and acquires rwMutex
        'R1', 'R1', 'R1', 'R1',
        // W1 arrives and blocks on rwMutex
        'W1',
        // R2 enters while R1 is still reading (bypasses waiting W1!)
        'R2', 'R2', 'R2', 'R2', 'R2',
        // R3 also enters before R1 & R2 finish (W1 keeps starving!)
        'R3', 'R3', 'R3', 'R3', 'R3',
        // Now R1, R2, R3 finish
        'R1', 'R1', 'R1', 'R1', 'R1',
        'R2', 'R2', 'R2', 'R2',
        'R3', 'R3', 'R3', 'R3',
        // Finally W1 wakes up and writes
        'W1', 'W1',
      ];

  const primitives: Record<string, SyncPrimitive> = {
    mutex: { id: 'mutex', kind: 'mutex', value: 1, owner: null, waitQueue: [] },
    rwMutex: { id: 'rwMutex', kind: 'semaphore', value: 1, owner: null, waitQueue: [] },
    ...(isFair
      ? {
          turnstile: {
            id: 'turnstile',
            kind: 'semaphore',
            value: 1,
            owner: null,
            waitQueue: [],
          },
        }
      : {}),
  };

  return {
    problemId: 'READERS_WRITERS',
    step: 0,
    threads,
    primitives,
    shared: { readCount: 0 },
    rwResource: {
      activeReaders: [],
      activeWriter: null,
      waitingWriters: [],
      readCompletions: 0,
      writeCompletions: 0,
    },
    anomalies: [],
    events: [],
    curatedSchedule,
    scheduleCursor: 0,
    rrCursor: 0,
    isComplete: false,
    isDeadlocked: false,
  };
}
