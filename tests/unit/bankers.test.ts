import { describe, expect, it } from 'vitest';
import {
  computeNeedMatrix,
  evaluateResourceRequest,
  generateRandomBankersState,
  runBankersSafety,
  validateBankersState,
} from '@/core/deadlock/bankers';
import { type BankersStateInput } from '@/core/deadlock/types';

// Classic Silberschatz Operating System Concepts Banker's Example (Safe State)
const SILBERSCHATZ_STATE: BankersStateInput = {
  processIds: ['P0', 'P1', 'P2', 'P3', 'P4'],
  resourceIds: ['A', 'B', 'C'],
  allocation: [
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2],
  ],
  max: [
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [2, 2, 2],
    [4, 3, 3],
  ],
  available: [3, 3, 2],
};

describe("Banker's Algorithm Core Engine (T-40)", () => {
  it('computes Need matrix and finds exact D-14 Safe Sequence on Silberschatz example', () => {
    const need = computeNeedMatrix(SILBERSCHATZ_STATE.max, SILBERSCHATZ_STATE.allocation);
    expect(need).toEqual([
      [7, 4, 3],
      [1, 2, 2],
      [6, 0, 0],
      [0, 1, 1],
      [4, 3, 1],
    ]);

    const safety = runBankersSafety(SILBERSCHATZ_STATE);
    expect(safety.isSafe).toBe(true);
    // Ascending PID scan (D-14): P1 -> P3 -> P0 -> P2 -> P4
    expect(safety.safeSequence).toEqual(['P1', 'P3', 'P0', 'P2', 'P4']);
    expect(safety.unfinishedPids).toEqual([]);
    expect(safety.finalWork).toEqual([10, 5, 7]);
  });

  it('detects an unsafe state and reports unfinished processes', () => {
    const unsafeState: BankersStateInput = {
      ...SILBERSCHATZ_STATE,
      available: [1, 0, 0],
    };

    const safety = runBankersSafety(unsafeState);
    expect(safety.isSafe).toBe(false);
    expect(safety.unfinishedPids.length).toBeGreaterThan(0);
  });

  it('handles all 4 Resource Request outcome branches accurately', () => {
    // 1. GRANTED: P1 requests (1, 0, 2) -> Safe
    const granted = evaluateResourceRequest(SILBERSCHATZ_STATE, 1, [1, 0, 2]);
    expect(granted.outcome).toBe('GRANTED');
    expect(granted.safetyResult?.isSafe).toBe(true);
    expect(granted.tentativeState?.available).toEqual([2, 3, 0]);

    // 2. MUST_WAIT: P4 requests (3, 3, 0) <= Need(4,3,1) but > Available(3,3,2)? No, (3,3,0) <= (3,3,2), so test (4, 0, 0) > Available(3,3,2)
    const mustWait = evaluateResourceRequest(SILBERSCHATZ_STATE, 4, [4, 0, 0]);
    expect(mustWait.outcome).toBe('MUST_WAIT');
    expect(mustWait.stages[0]!.passed).toBe(true);
    expect(mustWait.stages[1]!.passed).toBe(false);

    // 3. EXCEEDED_NEED: P3 requests (1, 0, 0) > Need[P3]=(0,1,1)
    const exceeded = evaluateResourceRequest(SILBERSCHATZ_STATE, 3, [1, 0, 0]);
    expect(exceeded.outcome).toBe('EXCEEDED_NEED');
    expect(exceeded.stages[0]!.passed).toBe(false);

    // 4. DENIED_UNSAFE: From a state where Available is tight, granting leaves no process finishable
    const tightState: BankersStateInput = {
      processIds: ['P0', 'P1'],
      resourceIds: ['A'],
      allocation: [[1], [1]],
      max: [[3], [3]],
      available: [2],
    };
    // P0 requests 1 -> Available becomes 1, Need[P0]=1, Need[P1]=2 -> P0 can still finish!
    // Instead: P0 max 4, alloc 1, need 3; P1 max 4, alloc 1, need 3; available 3 -> P0 requests 1 -> available 2, need[P0]=2 (safe!).
    // Better: P0 max 5, alloc 1, need 4; P1 max 4, alloc 1, need 3; available 3 -> P0 requests 1 -> avail 2, need[P0]=3, need[P1]=3 -> UNSAFE!
    const unsafeTarget: BankersStateInput = {
      processIds: ['P0', 'P1'],
      resourceIds: ['A'],
      allocation: [[1], [1]],
      max: [[5], [4]],
      available: [3],
    };
    const denied = evaluateResourceRequest(unsafeTarget, 0, [1]);
    expect(denied.outcome).toBe('DENIED_UNSAFE');
    expect(denied.stages[2]!.passed).toBe(false);
    expect(tightState.available).toEqual([2]); // sanity
  });

  it('rejects invalid matrices (Allocation > Max, negative entries)', () => {
    const invalid: BankersStateInput = {
      processIds: ['P0'],
      resourceIds: ['A', 'B'],
      allocation: [[3, -1]],
      max: [[2, 2]],
      available: [-1, 0],
    };

    const res = validateBankersState(invalid);
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(3);
    expect(() => runBankersSafety(invalid)).toThrow();
  });

  it('generates valid, deterministic seeded Banker states', () => {
    const s1 = generateRandomBankersState({ processCount: 4, resourceCount: 3, seed: 77 });
    const s2 = generateRandomBankersState({ processCount: 4, resourceCount: 3, seed: 77 });
    expect(s1).toEqual(s2);
    expect(validateBankersState(s1).valid).toBe(true);
  });
});
