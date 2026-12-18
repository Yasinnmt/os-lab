import { getProcessColor } from '@/core/scheduling/types/colors';
import {
  type SyncInstruction,
  type SyncSimulationState,
  type SyncThread,
} from '@/core/synchronization/types';

export interface ProducerConsumerOptions {
  capacity: number; // 2..6
  producers?: number;
  consumers?: number;
}

/**
 * Producer-Consumer (Bounded Circular Buffer) using mutex, empty, and full semaphores.
 */
export function createProducerConsumerState(
  options: ProducerConsumerOptions
): SyncSimulationState {
  const capacity = Math.max(2, Math.min(6, Math.floor(options.capacity)));
  const producerCount = Math.max(1, Math.min(3, Math.floor(options.producers ?? 2)));
  const consumerCount = Math.max(1, Math.min(3, Math.floor(options.consumers ?? 2)));

  const threads: SyncThread[] = [];
  let itemSeq = 1;

  for (let p = 0; p < producerCount; p += 1) {
    const id = `P${p + 1}`;
    const itemA = `D${itemSeq++}`;
    const itemB = `D${itemSeq++}`;
    const instructions: SyncInstruction[] = [
      { op: 'WAIT', syncId: 'empty', label: 'WAIT(empty)' },
      { op: 'LOCK', syncId: 'mutex', label: 'LOCK(mutex)' },
      { op: 'PRODUCE', item: itemA, label: `PRODUCE(${itemA})` },
      { op: 'UNLOCK', syncId: 'mutex', label: 'UNLOCK(mutex)' },
      { op: 'SIGNAL', syncId: 'full', label: 'SIGNAL(full)' },
      { op: 'WAIT', syncId: 'empty', label: 'WAIT(empty)' },
      { op: 'LOCK', syncId: 'mutex', label: 'LOCK(mutex)' },
      { op: 'PRODUCE', item: itemB, label: `PRODUCE(${itemB})` },
      { op: 'UNLOCK', syncId: 'mutex', label: 'UNLOCK(mutex)' },
      { op: 'SIGNAL', syncId: 'full', label: 'SIGNAL(full)' },
    ];

    threads.push({
      id,
      label: id,
      role: 'Producer',
      color: getProcessColor(p),
      pc: 0,
      state: 'Ready',
      blockedOn: null,
      registers: {},
      instructions,
      inCriticalSection: false,
      waitingSteps: 0,
    });
  }

  for (let c = 0; c < consumerCount; c += 1) {
    const id = `C${c + 1}`;
    const instructions: SyncInstruction[] = [
      { op: 'WAIT', syncId: 'full', label: 'WAIT(full)' },
      { op: 'LOCK', syncId: 'mutex', label: 'LOCK(mutex)' },
      { op: 'CONSUME', label: 'CONSUME()' },
      { op: 'UNLOCK', syncId: 'mutex', label: 'UNLOCK(mutex)' },
      { op: 'SIGNAL', syncId: 'empty', label: 'SIGNAL(empty)' },
      { op: 'WAIT', syncId: 'full', label: 'WAIT(full)' },
      { op: 'LOCK', syncId: 'mutex', label: 'LOCK(mutex)' },
      { op: 'CONSUME', label: 'CONSUME()' },
      { op: 'UNLOCK', syncId: 'mutex', label: 'UNLOCK(mutex)' },
      { op: 'SIGNAL', syncId: 'empty', label: 'SIGNAL(empty)' },
    ];

    threads.push({
      id,
      label: id,
      role: 'Consumer',
      color: getProcessColor(producerCount + c),
      pc: 0,
      state: 'Ready',
      blockedOn: null,
      registers: {},
      instructions,
      inCriticalSection: false,
      waitingSteps: 0,
    });
  }

  // Curated schedule: Consumer C1 tries early (blocks on empty buffer), then Producers fill, then Consumers drain
  const curatedSchedule: string[] = [];
  if (consumerCount > 0) curatedSchedule.push('C1'); // Demonstrates blocking on WAIT(full)
  for (let i = 0; i < 12; i += 1) {
    for (const t of threads) {
      curatedSchedule.push(t.id);
    }
  }

  return {
    problemId: 'PRODUCER_CONSUMER',
    step: 0,
    threads,
    primitives: {
      mutex: { id: 'mutex', kind: 'mutex', value: 1, owner: null, waitQueue: [] },
      empty: { id: 'empty', kind: 'semaphore', value: capacity, owner: null, waitQueue: [] },
      full: { id: 'full', kind: 'semaphore', value: 0, owner: null, waitQueue: [] },
    },
    shared: {},
    buffer: {
      capacity,
      slots: Array.from({ length: capacity }, () => null),
      inPtr: 0,
      outPtr: 0,
      count: 0,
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
