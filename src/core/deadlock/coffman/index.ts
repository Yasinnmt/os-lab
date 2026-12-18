import {
  type CoffmanConditionId,
  type CoffmanConditionMetadata,
  type CoffmanPreventionConfig,
  type CoffmanSimulationResult,
  type CoffmanTraceStep,
} from '@/core/deadlock/types';

export const COFFMAN_CONDITIONS: readonly CoffmanConditionMetadata[] = [
  {
    id: 'MUTUAL_EXCLUSION',
    name: 'Mutual Exclusion',
    strategyName: 'Sharable / Spooling Access',
    howItBreaks:
      'Virtualizes or makes resources sharable (e.g., read-only files or print spooling) so processes do not block each other.',
    tradeOff:
      'Not feasible for intrinsically non-sharable resources like write-locks, mutexes, or hardware registers.',
  },
  {
    id: 'HOLD_AND_WAIT',
    name: 'Hold and Wait',
    strategyName: 'Atomic All-or-Nothing Acquisition',
    howItBreaks:
      'Processes must request all required resources atomically before starting, or release held ones before requesting more.',
    tradeOff:
      'Low resource utilization (resources held long before use) and potential starvation for processes needing many popular resources.',
  },
  {
    id: 'NO_PREEMPTION',
    name: 'No Preemption',
    strategyName: 'Resource Preemption & Rollback',
    howItBreaks:
      'If a process holding a resource is denied another, the OS forcibly preempts its held resources and restarts it later.',
    tradeOff:
      'High rollback/checkpointing overhead; only safe for resources whose state can be cleanly saved and restored (e.g., CPU registers, memory).',
  },
  {
    id: 'CIRCULAR_WAIT',
    name: 'Circular Wait',
    strategyName: 'Strict Resource Ordering (R1 < R2)',
    howItBreaks:
      'Imposes a global total ordering on resource types and requires every process to acquire resources strictly in increasing order.',
    tradeOff:
      'Most practical in real kernels (lock hierarchy), but requires discipline across large codebases and may force early acquisition of low-numbered locks.',
  },
] as const;

export const DEFAULT_COFFMAN_CONFIG: CoffmanPreventionConfig = {
  breakMutualExclusion: false,
  breakHoldAndWait: false,
  breakNoPreemption: false,
  breakCircularWait: false,
};

/**
 * Generates a deterministic trace for a 2-process (P1, P2), 2-resource (R1, R2) scenario.
 * When all 4 Coffman conditions hold, P1 and P2 deadlock.
 * Breaking any single condition yields a verified deadlock-free execution trace.
 */
export function simulateCoffmanPrevention(
  config: CoffmanPreventionConfig
): CoffmanSimulationResult {
  const brokenConditions: CoffmanConditionId[] = [];
  if (config.breakMutualExclusion) brokenConditions.push('MUTUAL_EXCLUSION');
  if (config.breakHoldAndWait) brokenConditions.push('HOLD_AND_WAIT');
  if (config.breakNoPreemption) brokenConditions.push('NO_PREEMPTION');
  if (config.breakCircularWait) brokenConditions.push('CIRCULAR_WAIT');

  // Case 1: All 4 conditions active -> Classic Deadlock
  if (brokenConditions.length === 0) {
    const steps: CoffmanTraceStep[] = [
      {
        stepIndex: 0,
        actor: 'P1',
        action: 'LOCK(R1)',
        heldResources: { P1: ['R1'], P2: [] },
        waitingOn: { P1: null, P2: null },
        status: 'progress',
        explanation: 'P1 acquires exclusive lock on R1.',
      },
      {
        stepIndex: 1,
        actor: 'P2',
        action: 'LOCK(R2)',
        heldResources: { P1: ['R1'], P2: ['R2'] },
        waitingOn: { P1: null, P2: null },
        status: 'progress',
        explanation: 'P2 acquires exclusive lock on R2.',
      },
      {
        stepIndex: 2,
        actor: 'P1',
        action: 'LOCK(R2) -> BLOCKED',
        heldResources: { P1: ['R1'], P2: ['R2'] },
        waitingOn: { P1: 'R2', P2: null },
        status: 'blocked',
        explanation: 'P1 holds R1 and blocks waiting for R2 (held by P2).',
      },
      {
        stepIndex: 3,
        actor: 'P2',
        action: 'LOCK(R1) -> DEADLOCK',
        heldResources: { P1: ['R1'], P2: ['R2'] },
        waitingOn: { P1: 'R2', P2: 'R1' },
        status: 'deadlock',
        explanation:
          'P2 holds R2 and blocks waiting for R1 (held by P1). Circular wait formed — Deadlock!',
      },
    ];

    return {
      config: { ...config },
      brokenConditions,
      deadlocked: true,
      steps,
      summary:
        'All 4 Coffman conditions hold simultaneously. P1 and P2 enter a permanent circular wait (Deadlock).',
    };
  }

  // Case 2: Break Mutual Exclusion (Sharable / Spooling)
  if (config.breakMutualExclusion) {
    const steps: CoffmanTraceStep[] = [
      {
        stepIndex: 0,
        actor: 'P1',
        action: 'ACCESS_SHARED(R1)',
        heldResources: { P1: ['R1 (shared)'], P2: [] },
        waitingOn: { P1: null, P2: null },
        status: 'progress',
        explanation: 'R1 is virtualized/sharable; P1 accesses R1 without exclusive lock.',
      },
      {
        stepIndex: 1,
        actor: 'P2',
        action: 'ACCESS_SHARED(R2, R1)',
        heldResources: { P1: ['R1 (shared)'], P2: ['R2 (shared)', 'R1 (shared)'] },
        waitingOn: { P1: null, P2: null },
        status: 'progress',
        explanation: 'P2 concurrently accesses R2 and R1 without blocking P1.',
      },
      {
        stepIndex: 2,
        actor: 'P1',
        action: 'ACCESS_SHARED(R2) & FINISH',
        heldResources: { P1: [], P2: ['R2 (shared)', 'R1 (shared)'] },
        waitingOn: { P1: null, P2: null },
        status: 'completed',
        explanation: 'P1 accesses R2 concurrently and completes cleanly.',
      },
      {
        stepIndex: 3,
        actor: 'P2',
        action: 'FINISH',
        heldResources: { P1: [], P2: [] },
        waitingOn: { P1: null, P2: null },
        status: 'completed',
        explanation: 'P2 completes cleanly. Deadlock prevented by breaking Mutual Exclusion.',
      },
    ];

    return {
      config: { ...config },
      brokenConditions,
      deadlocked: false,
      steps,
      summary:
        'Deadlock prevented by breaking Mutual Exclusion (sharable/spooled resource access).',
    };
  }

  // Case 3: Break Hold and Wait (Atomic All-or-Nothing)
  if (config.breakHoldAndWait) {
    const steps: CoffmanTraceStep[] = [
      {
        stepIndex: 0,
        actor: 'P1',
        action: 'LOCK_ALL(R1, R2)',
        heldResources: { P1: ['R1', 'R2'], P2: [] },
        waitingOn: { P1: null, P2: null },
        status: 'progress',
        explanation: 'P1 atomically requests and acquires both R1 and R2 together.',
      },
      {
        stepIndex: 1,
        actor: 'P2',
        action: 'LOCK_ALL(R1, R2) -> WAIT (holds none)',
        heldResources: { P1: ['R1', 'R2'], P2: [] },
        waitingOn: { P1: null, P2: 'R1, R2' },
        status: 'blocked',
        explanation: 'P2 waits until both R1 and R2 are free without holding any resource.',
      },
      {
        stepIndex: 2,
        actor: 'P1',
        action: 'UNLOCK(R1, R2) & FINISH',
        heldResources: { P1: [], P2: [] },
        waitingOn: { P1: null, P2: null },
        status: 'completed',
        explanation: 'P1 finishes and releases both R1 and R2.',
      },
      {
        stepIndex: 3,
        actor: 'P2',
        action: 'LOCK_ALL(R1, R2) & FINISH',
        heldResources: { P1: [], P2: [] },
        waitingOn: { P1: null, P2: null },
        status: 'completed',
        explanation:
          'P2 atomically acquires R1 and R2, completes, and releases both. Deadlock prevented!',
      },
    ];

    return {
      config: { ...config },
      brokenConditions,
      deadlocked: false,
      steps,
      summary:
        'Deadlock prevented by breaking Hold and Wait (atomic all-or-nothing acquisition).',
    };
  }

  // Case 4: Break No Preemption (Preempt & Rollback)
  if (config.breakNoPreemption) {
    const steps: CoffmanTraceStep[] = [
      {
        stepIndex: 0,
        actor: 'P1',
        action: 'LOCK(R1)',
        heldResources: { P1: ['R1'], P2: [] },
        waitingOn: { P1: null, P2: null },
        status: 'progress',
        explanation: 'P1 acquires R1.',
      },
      {
        stepIndex: 1,
        actor: 'P2',
        action: 'LOCK(R2)',
        heldResources: { P1: ['R1'], P2: ['R2'] },
        waitingOn: { P1: null, P2: null },
        status: 'progress',
        explanation: 'P2 acquires R2.',
      },
      {
        stepIndex: 2,
        actor: 'OS',
        action: 'PREEMPT(R1 from P1)',
        heldResources: { P1: [], P2: ['R2'] },
        waitingOn: { P1: 'R1, R2', P2: null },
        status: 'preempted',
        explanation:
          'P1 requested busy R2, so the OS preempted R1 from P1 and rolled P1 back.',
      },
      {
        stepIndex: 3,
        actor: 'P2',
        action: 'LOCK(R1) -> UNLOCK(R1, R2) & FINISH',
        heldResources: { P1: [], P2: [] },
        waitingOn: { P1: null, P2: null },
        status: 'completed',
        explanation: 'P2 acquires freed R1, completes execution, and releases R1 and R2.',
      },
      {
        stepIndex: 4,
        actor: 'P1',
        action: 'RETRY LOCK(R1, R2) & FINISH',
        heldResources: { P1: [], P2: [] },
        waitingOn: { P1: null, P2: null },
        status: 'completed',
        explanation: 'P1 restarts, acquires R1 and R2, and completes cleanly.',
      },
    ];

    return {
      config: { ...config },
      brokenConditions,
      deadlocked: false,
      steps,
      summary:
        'Deadlock prevented by breaking No Preemption (OS preempts held resource on contention).',
    };
  }

  // Case 5: Break Circular Wait (Strict Resource Ordering R1 < R2)
  const steps: CoffmanTraceStep[] = [
    {
      stepIndex: 0,
      actor: 'P1',
      action: 'LOCK(R1)',
      heldResources: { P1: ['R1'], P2: [] },
      waitingOn: { P1: null, P2: null },
      status: 'progress',
      explanation: 'Under global ordering R1 < R2, P1 acquires R1 first.',
    },
    {
      stepIndex: 1,
      actor: 'P2',
      action: 'LOCK(R1) -> WAIT (ordered R1 < R2)',
      heldResources: { P1: ['R1'], P2: [] },
      waitingOn: { P1: null, P2: 'R1' },
      status: 'blocked',
      explanation:
        'P2 is forbidden from locking R2 before R1; P2 waits for R1 while holding nothing.',
    },
    {
      stepIndex: 2,
      actor: 'P1',
      action: 'LOCK(R2) -> UNLOCK(R1, R2) & FINISH',
      heldResources: { P1: [], P2: [] },
      waitingOn: { P1: null, P2: null },
      status: 'completed',
      explanation: 'P1 acquires R2 without contention, completes, and releases R1 and R2.',
    },
    {
      stepIndex: 3,
      actor: 'P2',
      action: 'LOCK(R1) -> LOCK(R2) & FINISH',
      heldResources: { P1: [], P2: [] },
      waitingOn: { P1: null, P2: null },
      status: 'completed',
      explanation: 'P2 acquires R1 then R2 in order and completes. Circular wait is impossible!',
    },
  ];

  return {
    config: { ...config },
    brokenConditions,
    deadlocked: false,
    steps,
    summary:
      'Deadlock prevented by breaking Circular Wait (strict resource lock ordering R1 < R2).',
  };
}
