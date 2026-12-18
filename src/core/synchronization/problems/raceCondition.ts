import { getProcessColor } from '@/core/scheduling/types/colors';
import {
  type SyncInstruction,
  type SyncSimulationState,
  type SyncThread,
} from '@/core/synchronization/types';

export interface RaceConditionOptions {
  useMutex: boolean;
  threadCount?: number;
}

/**
 * Critical Section & Race Condition (Shared Counter: LOAD -> ADD -> STORE).
 * - useMutex = false: curated interleaving reproduces Lost Update (counter = 1 instead of N).
 * - useMutex = true: mutex enforces Mutual Exclusion and exact final counter = N.
 */
export function createRaceConditionState(
  options: RaceConditionOptions
): SyncSimulationState {
  const count = Math.max(2, Math.min(4, Math.floor(options.threadCount ?? 2)));
  const threads: SyncThread[] = [];

  for (let i = 0; i < count; i += 1) {
    const id = `T${i + 1}`;
    const coreOps: SyncInstruction[] = [
      { op: 'ENTER_CS', label: 'ENTER_CS' },
      { op: 'LOAD', reg: 'R1', sharedKey: 'counter', label: 'LOAD R1, counter' },
      { op: 'ADD', reg: 'R1', value: 1, label: 'ADD R1, 1' },
      { op: 'STORE', sharedKey: 'counter', reg: 'R1', label: 'STORE counter, R1' },
      { op: 'EXIT_CS', label: 'EXIT_CS' },
    ];

    const instructions: SyncInstruction[] = options.useMutex
      ? [
          { op: 'LOCK', syncId: 'mutex', label: 'LOCK(mutex)' },
          ...coreOps,
          { op: 'UNLOCK', syncId: 'mutex', label: 'UNLOCK(mutex)' },
        ]
      : coreOps;

    threads.push({
      id,
      label: id,
      role: 'Incrementer',
      color: getProcessColor(i),
      pc: 0,
      state: 'Ready',
      blockedOn: null,
      registers: { R1: 0 },
      instructions,
      inCriticalSection: false,
      waitingSteps: 0,
    });
  }

  // Curated schedule: round-robin instruction-by-instruction so unsynchronized mode reliably causes Lost Update
  const curatedSchedule: string[] = [];
  const maxInstr = threads[0]!.instructions.length;
  for (let pc = 0; pc < maxInstr; pc += 1) {
    for (const t of threads) {
      curatedSchedule.push(t.id);
    }
  }

  return {
    problemId: 'RACE_CONDITION',
    step: 0,
    threads,
    primitives: options.useMutex
      ? {
          mutex: { id: 'mutex', kind: 'mutex', value: 1, owner: null, waitQueue: [] },
        }
      : {},
    shared: { counter: 0 },
    expectedFinalCounter: count,
    anomalies: [],
    events: [],
    curatedSchedule,
    scheduleCursor: 0,
    rrCursor: 0,
    isComplete: false,
    isDeadlocked: false,
  };
}
