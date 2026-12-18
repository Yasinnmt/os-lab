import { describe, expect, it } from 'vitest';
import { stepNextDeterministic } from '@/core/synchronization/engine';
import {
  createDiningPhilosophersState,
  createProducerConsumerState,
  createRaceConditionState,
  createReadersWritersState,
} from '@/core/synchronization/problems';
import { type SyncSimulationState } from '@/core/synchronization/types';

function runToCompletion(initial: SyncSimulationState, maxSteps = 200): SyncSimulationState {
  let state = initial;
  for (let i = 0; i < maxSteps && !state.isComplete && !state.isDeadlocked; i += 1) {
    state = stepNextDeterministic(state);
  }
  return state;
}

describe('Four Classic Synchronization Problems Core Logic (T-45)', () => {
  it('reproduces Lost Update without Mutex and prevents it with Mutex ON', () => {
    const unsafeEnd = runToCompletion(createRaceConditionState({ useMutex: false }));
    expect(unsafeEnd.isComplete).toBe(true);
    expect(unsafeEnd.shared.counter).toBe(1); // Lost update (expected 2)
    expect(unsafeEnd.anomalies.some((a) => a.kind === 'RACE_CONDITION')).toBe(true);
    expect(unsafeEnd.anomalies.some((a) => a.kind === 'MUTUAL_EXCLUSION_VIOLATION')).toBe(
      true
    );

    const safeEnd = runToCompletion(createRaceConditionState({ useMutex: true }));
    expect(safeEnd.isComplete).toBe(true);
    expect(safeEnd.shared.counter).toBe(2);
    expect(safeEnd.anomalies).toHaveLength(0);
  });

  it('respects bounded circular buffer invariants in Producer-Consumer without overflow/underflow', () => {
    let state = createProducerConsumerState({ capacity: 3, producers: 2, consumers: 2 });
    for (let i = 0; i < 100 && !state.isComplete && !state.isDeadlocked; i += 1) {
      state = stepNextDeterministic(state);
      expect(state.buffer!.count).toBeGreaterThanOrEqual(0);
      expect(state.buffer!.count).toBeLessThanOrEqual(3);
    }
    expect(state.isComplete).toBe(true);
    expect(state.isDeadlocked).toBe(false);
    expect(state.buffer!.count).toBe(0);
  });

  it('demonstrates Writer Starvation in Readers-Preference and prevents it in Fair policy', () => {
    const starvingEnd = runToCompletion(
      createReadersWritersState({ policy: 'readers-preference' })
    );
    expect(starvingEnd.isComplete).toBe(true);
    expect(starvingEnd.anomalies.some((a) => a.kind === 'STARVATION_WARNING')).toBe(true);
    expect(starvingEnd.rwResource?.readCompletions).toBe(3);
    expect(starvingEnd.rwResource?.writeCompletions).toBe(1);

    const fairEnd = runToCompletion(createReadersWritersState({ policy: 'fair' }));
    expect(fairEnd.isComplete).toBe(true);
    expect(fairEnd.anomalies.some((a) => a.kind === 'STARVATION_WARNING')).toBe(false);
    expect(fairEnd.rwResource?.writeCompletions).toBe(1);
  });

  it('reproduces circular Deadlock in Naive Dining Philosophers and completes Deadlock-Free in Asymmetric & Arbitrator', () => {
    const naiveEnd = runToCompletion(
      createDiningPhilosophersState({ philosopherCount: 5, strategy: 'naive' })
    );
    expect(naiveEnd.isDeadlocked).toBe(true);
    expect(naiveEnd.anomalies.some((a) => a.kind === 'DEADLOCK')).toBe(true);

    const asymEnd = runToCompletion(
      createDiningPhilosophersState({ philosopherCount: 5, strategy: 'asymmetric' })
    );
    expect(asymEnd.isComplete).toBe(true);
    expect(asymEnd.isDeadlocked).toBe(false);

    const arbEnd = runToCompletion(
      createDiningPhilosophersState({ philosopherCount: 5, strategy: 'arbitrator' })
    );
    expect(arbEnd.isComplete).toBe(true);
    expect(arbEnd.isDeadlocked).toBe(false);
  });
});
