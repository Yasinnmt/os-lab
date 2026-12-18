import { getProcessColor } from '@/core/scheduling/types/colors';
import {
  type SyncInstruction,
  type SyncPrimitive,
  type SyncSimulationState,
  type SyncThread,
} from '@/core/synchronization/types';

export type DiningStrategy = 'naive' | 'asymmetric' | 'arbitrator';

export interface DiningPhilosophersOptions {
  philosopherCount: number; // 3..6
  strategy: DiningStrategy;
}

/**
 * Dining Philosophers Problem:
 * - naive: every philosopher picks left fork then right fork -> curated schedule reproduces circular Deadlock.
 * - asymmetric: last philosopher picks right fork (0) first, breaking circular wait -> Deadlock-Free.
 * - arbitrator: waiter semaphore initialized to N-1 limits seated philosophers -> Deadlock-Free.
 */
export function createDiningPhilosophersState(
  options: DiningPhilosophersOptions
): SyncSimulationState {
  const n = Math.max(3, Math.min(6, Math.floor(options.philosopherCount)));
  const primitives: Record<string, SyncPrimitive> = {};

  for (let i = 0; i < n; i += 1) {
    primitives[`fork-${i}`] = {
      id: `fork-${i}`,
      kind: 'mutex',
      value: 1,
      owner: null,
      waitQueue: [],
    };
  }

  if (options.strategy === 'arbitrator') {
    primitives.waiter = {
      id: 'waiter',
      kind: 'semaphore',
      value: n - 1,
      owner: null,
      waitQueue: [],
    };
  }

  const threads: SyncThread[] = [];
  for (let i = 0; i < n; i += 1) {
    const id = `Ph${i}`;
    const leftFork = i;
    const rightFork = (i + 1) % n;
    const reverseOrder = options.strategy === 'asymmetric' && i === n - 1;
    const firstFork = reverseOrder ? rightFork : leftFork;
    const secondFork = reverseOrder ? leftFork : rightFork;

    const instructions: SyncInstruction[] = [
      { op: 'THINK', label: 'THINK()' },
      { op: 'HUNGRY', label: 'HUNGRY()' },
      ...(options.strategy === 'arbitrator'
        ? [{ op: 'WAIT' as const, syncId: 'waiter', label: 'WAIT(waiter)' }]
        : []),
      { op: 'PICK_FORK', forkIndex: firstFork, label: `PICK_FORK(${firstFork})` },
      { op: 'PICK_FORK', forkIndex: secondFork, label: `PICK_FORK(${secondFork})` },
      { op: 'EAT', label: 'EAT()' },
      { op: 'PUT_FORK', forkIndex: secondFork, label: `PUT_FORK(${secondFork})` },
      { op: 'PUT_FORK', forkIndex: firstFork, label: `PUT_FORK(${firstFork})` },
      ...(options.strategy === 'arbitrator'
        ? [{ op: 'SIGNAL' as const, syncId: 'waiter', label: 'SIGNAL(waiter)' }]
        : []),
    ];

    threads.push({
      id,
      label: `Philosopher ${i}`,
      role: 'Philosopher',
      color: getProcessColor(i),
      pc: 0,
      state: 'Ready',
      blockedOn: null,
      registers: {},
      instructions,
      inCriticalSection: false,
      philosopherState: 'Thinking',
      waitingSteps: 0,
    });
  }

  // Round-robin instruction schedule: in 'naive' mode, all N philosophers simultaneously pick their left fork
  // and then all block on their right fork -> guaranteed Deadlock!
  const curatedSchedule: string[] = [];
  const maxSteps = threads[0]!.instructions.length;
  for (let pc = 0; pc < maxSteps; pc += 1) {
    for (const t of threads) {
      curatedSchedule.push(t.id);
    }
  }

  return {
    problemId: 'DINING_PHILOSOPHERS',
    step: 0,
    threads,
    primitives,
    shared: {},
    diningTable: {
      philosopherCount: n,
      forkOwners: Array.from({ length: n }, () => null),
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
