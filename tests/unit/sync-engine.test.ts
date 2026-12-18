import { describe, expect, it } from 'vitest';
import {
  createSyncHistory,
  pushSyncState,
  resetSyncHistory,
  stepBackSyncHistory,
  stepNextDeterministic,
  stepThread,
} from '@/core/synchronization/engine';
import { type SyncSimulationState } from '@/core/synchronization/types';

function makeMutexState(): SyncSimulationState {
  return {
    problemId: 'RACE_CONDITION',
    step: 0,
    threads: [
      {
        id: 'T1',
        label: 'Thread 1',
        role: 'Worker',
        color: '#818CF8',
        pc: 0,
        state: 'Ready',
        blockedOn: null,
        registers: {},
        inCriticalSection: false,
        waitingSteps: 0,
        instructions: [
          { op: 'LOCK', syncId: 'mutex', label: 'LOCK(mutex)' },
          { op: 'LOAD', reg: 'R1', sharedKey: 'counter', label: 'LOAD R1, counter' },
          { op: 'ADD', reg: 'R1', value: 1, label: 'ADD R1, 1' },
          { op: 'STORE', sharedKey: 'counter', reg: 'R1', label: 'STORE counter, R1' },
          { op: 'UNLOCK', syncId: 'mutex', label: 'UNLOCK(mutex)' },
        ],
      },
      {
        id: 'T2',
        label: 'Thread 2',
        role: 'Worker',
        color: '#22D3EE',
        pc: 0,
        state: 'Ready',
        blockedOn: null,
        registers: {},
        inCriticalSection: false,
        waitingSteps: 0,
        instructions: [
          { op: 'LOCK', syncId: 'mutex', label: 'LOCK(mutex)' },
          { op: 'LOAD', reg: 'R1', sharedKey: 'counter', label: 'LOAD R1, counter' },
          { op: 'ADD', reg: 'R1', value: 1, label: 'ADD R1, 1' },
          { op: 'STORE', sharedKey: 'counter', reg: 'R1', label: 'STORE counter, R1' },
          { op: 'UNLOCK', syncId: 'mutex', label: 'UNLOCK(mutex)' },
        ],
      },
    ],
    primitives: {
      mutex: { id: 'mutex', kind: 'mutex', value: 1, owner: null, waitQueue: [] },
    },
    shared: { counter: 0 },
    expectedFinalCounter: 2,
    anomalies: [],
    events: [],
    curatedSchedule: [],
    scheduleCursor: 0,
    rrCursor: 0,
    isComplete: false,
    isDeadlocked: false,
  };
}

describe('Synchronization Dual-Mode Deterministic Engine (T-44)', () => {
  it('enforces strict FIFO blocking & unblocking on mutexes and prevents stepping blocked threads (D-16)', () => {
    const s0 = makeMutexState();
    const s1 = stepThread(s0, 'T1', 'manual'); // T1 acquires mutex
    expect(s1.primitives.mutex!.owner).toBe('T1');

    const s2 = stepThread(s1, 'T2', 'manual'); // T2 blocks on mutex
    expect(s2.threads[1]!.state).toBe('Blocked');
    expect(s2.primitives.mutex!.waitQueue).toEqual(['T2']);

    // Attempting to step blocked T2 is a no-op
    const s2NoOp = stepThread(s2, 'T2', 'manual');
    expect(s2NoOp).toBe(s2);

    // Finish T1 -> UNLOCK transfers ownership to T2 and unblocks it
    let cur = s2;
    cur = stepThread(cur, 'T1', 'manual'); // LOAD
    cur = stepThread(cur, 'T1', 'manual'); // ADD
    cur = stepThread(cur, 'T1', 'manual'); // STORE -> counter = 1
    cur = stepThread(cur, 'T1', 'manual'); // UNLOCK -> wakes T2

    expect(cur.threads[0]!.state).toBe('Completed');
    expect(cur.threads[1]!.state).toBe('Ready');
    expect(cur.primitives.mutex!.owner).toBe('T2');

    // Run remaining steps automatically
    while (!cur.isComplete && !cur.isDeadlocked) {
      cur = stepNextDeterministic(cur);
    }
    expect(cur.isComplete).toBe(true);
    expect(cur.shared.counter).toBe(2);
    expect(cur.anomalies).toHaveLength(0);
  });

  it('supports reversible undo/reset across mixed manual and automatic steps', () => {
    const s0 = makeMutexState();
    let hist = createSyncHistory(s0);

    const s1 = stepThread(hist.states[hist.currentIndex]!, 'T1', 'manual');
    hist = pushSyncState(hist, s1);
    const s2 = stepNextDeterministic(hist.states[hist.currentIndex]!);
    hist = pushSyncState(hist, s2);

    expect(hist.currentIndex).toBe(2);
    hist = stepBackSyncHistory(hist);
    expect(hist.currentIndex).toBe(1);
    expect(hist.states[hist.currentIndex]!.step).toBe(1);

    hist = resetSyncHistory(hist);
    expect(hist.currentIndex).toBe(0);
    expect(hist.states[0]!.step).toBe(0);
  });
});
