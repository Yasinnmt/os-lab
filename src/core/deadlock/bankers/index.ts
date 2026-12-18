import {
  type BankersSafetyResult,
  type BankersSafetyStep,
  type BankersStateInput,
  type DeadlockValidationError,
  type DeadlockValidationResult,
  type RandomBankersOptions,
  type ResourceRequestCheckStage,
  type ResourceRequestResult,
} from '@/core/deadlock/types';

export const MIN_BANKERS_PROCESSES = 1;
export const MAX_BANKERS_PROCESSES = 8;
export const MIN_BANKERS_RESOURCES = 1;
export const MAX_BANKERS_RESOURCES = 5;

function isNonNegInt(n: number): boolean {
  return Number.isFinite(n) && Number.isInteger(n) && n >= 0;
}

/**
 * Computes Need[i][j] = Max[i][j] - Allocation[i][j] without mutating inputs.
 */
export function computeNeedMatrix(
  max: readonly (readonly number[])[],
  allocation: readonly (readonly number[])[]
): number[][] {
  return max.map((row, i) =>
    row.map((maxVal, j) => maxVal - (allocation[i]?.[j] ?? 0))
  );
}

/**
 * Validates Banker's Algorithm matrices and vectors without mutating inputs.
 */
export function validateBankersState(state: BankersStateInput): DeadlockValidationResult {
  const errors: DeadlockValidationError[] = [];
  const pCount = state.processIds.length;
  const rCount = state.resourceIds.length;

  if (pCount < MIN_BANKERS_PROCESSES || pCount > MAX_BANKERS_PROCESSES) {
    errors.push({
      field: 'processIds',
      message: `Process count must be between ${MIN_BANKERS_PROCESSES} and ${MAX_BANKERS_PROCESSES}.`,
    });
  }
  if (rCount < MIN_BANKERS_RESOURCES || rCount > MAX_BANKERS_RESOURCES) {
    errors.push({
      field: 'resourceIds',
      message: `Resource type count must be between ${MIN_BANKERS_RESOURCES} and ${MAX_BANKERS_RESOURCES}.`,
    });
  }
  if (state.available.length !== rCount) {
    errors.push({
      field: 'available',
      message: `Available vector length (${state.available.length}) must match resource count (${rCount}).`,
    });
  }
  if (state.allocation.length !== pCount) {
    errors.push({
      field: 'allocation',
      message: `Allocation matrix rows (${state.allocation.length}) must match process count (${pCount}).`,
    });
  }
  if (state.max.length !== pCount) {
    errors.push({
      field: 'max',
      message: `Max matrix rows (${state.max.length}) must match process count (${pCount}).`,
    });
  }

  state.available.forEach((val, j) => {
    if (!isNonNegInt(val)) {
      errors.push({
        field: 'available',
        message: `Available[${state.resourceIds[j] ?? j}] must be a non-negative integer.`,
        col: j,
      });
    }
  });

  for (let i = 0; i < pCount; i += 1) {
    const allocRow = state.allocation[i];
    const maxRow = state.max[i];
    if (!allocRow || allocRow.length !== rCount) {
      errors.push({
        field: 'allocation',
        message: `Allocation row for ${state.processIds[i]} must have ${rCount} columns.`,
        row: i,
      });
      continue;
    }
    if (!maxRow || maxRow.length !== rCount) {
      errors.push({
        field: 'max',
        message: `Max row for ${state.processIds[i]} must have ${rCount} columns.`,
        row: i,
      });
      continue;
    }

    for (let j = 0; j < rCount; j += 1) {
      const a = allocRow[j]!;
      const m = maxRow[j]!;
      if (!isNonNegInt(a)) {
        errors.push({
          field: 'allocation',
          message: `Allocation[${state.processIds[i]}][${state.resourceIds[j]}] must be a non-negative integer.`,
          row: i,
          col: j,
        });
      }
      if (!isNonNegInt(m)) {
        errors.push({
          field: 'max',
          message: `Max[${state.processIds[i]}][${state.resourceIds[j]}] must be a non-negative integer.`,
          row: i,
          col: j,
        });
      }
      if (isNonNegInt(a) && isNonNegInt(m) && a > m) {
        errors.push({
          field: 'allocation',
          message: `Allocation[${state.processIds[i]}][${state.resourceIds[j]}] (${a}) cannot exceed Max (${m}).`,
          row: i,
          col: j,
        });
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Banker's Safety Algorithm (D-14):
 * Scans unfinished processes in ascending index/PID order and selects the first with Need[i] <= Work.
 */
export function runBankersSafety(state: BankersStateInput): BankersSafetyResult {
  const validation = validateBankersState(state);
  if (!validation.valid) {
    throw new Error(validation.errors.map((e) => e.message).join(' '));
  }

  const pCount = state.processIds.length;
  const rCount = state.resourceIds.length;
  const need = computeNeedMatrix(state.max, state.allocation);
  const work = [...state.available];
  const finish = Array.from({ length: pCount }, () => false);
  const safeSequence: string[] = [];
  const steps: BankersSafetyStep[] = [];

  let progress = true;
  while (progress && safeSequence.length < pCount) {
    progress = false;

    for (let i = 0; i < pCount; i += 1) {
      if (finish[i]) continue;

      const workBefore = [...work];
      const bottlenecks: number[] = [];
      for (let j = 0; j < rCount; j += 1) {
        if (need[i]![j]! > work[j]!) {
          bottlenecks.push(j);
        }
      }

      if (bottlenecks.length === 0) {
        for (let j = 0; j < rCount; j += 1) {
          work[j] = work[j]! + state.allocation[i]![j]!;
        }
        finish[i] = true;
        safeSequence.push(state.processIds[i]!);
        progress = true;

        steps.push({
          stepIndex: steps.length,
          candidateIndex: i,
          candidatePid: state.processIds[i]!,
          workBefore,
          workAfter: [...work],
          finish: [...finish],
          safeSequence: [...safeSequence],
          satisfied: true,
          bottleneckResourceIndices: [],
          explanation: `${state.processIds[i]} satisfies Need [${need[i]!.join(', ')}] <= Work [${workBefore.join(', ')}]. Released Allocation [${state.allocation[i]!.join(', ')}] -> Work = [${work.join(', ')}].`,
        });
        break; // Restart scan from ascending PID 0 per D-14
      } else {
        const bottleneckNames = bottlenecks
          .map(
            (j) =>
              `${state.resourceIds[j]} (Need ${need[i]![j]} > Work ${work[j]})`
          )
          .join(', ');

        steps.push({
          stepIndex: steps.length,
          candidateIndex: i,
          candidatePid: state.processIds[i]!,
          workBefore,
          workAfter: [...work],
          finish: [...finish],
          safeSequence: [...safeSequence],
          satisfied: false,
          bottleneckResourceIndices: bottlenecks,
          explanation: `${state.processIds[i]} cannot run yet: ${bottleneckNames}.`,
        });
      }
    }
  }

  const unfinishedPids = state.processIds.filter((_, i) => !finish[i]);
  const isSafe = unfinishedPids.length === 0;

  return {
    isSafe,
    safeSequence,
    unfinishedPids,
    need,
    steps,
    finalWork: [...work],
  };
}

/**
 * Banker's Resource Request Algorithm:
 * 1. Check Request <= Need[i] (else EXCEEDED_NEED)
 * 2. Check Request <= Available (else MUST_WAIT)
 * 3. Tentatively allocate and run Safety Algorithm -> GRANTED or DENIED_UNSAFE (rollback).
 */
export function evaluateResourceRequest(
  state: BankersStateInput,
  processIndex: number,
  request: readonly number[]
): ResourceRequestResult {
  const validation = validateBankersState(state);
  if (!validation.valid) {
    throw new Error(validation.errors.map((e) => e.message).join(' '));
  }
  if (processIndex < 0 || processIndex >= state.processIds.length) {
    throw new Error(`Invalid process index ${processIndex}.`);
  }
  if (request.length !== state.resourceIds.length || !request.every(isNonNegInt)) {
    throw new Error('Request vector must contain non-negative integers for every resource type.');
  }

  const pid = state.processIds[processIndex]!;
  const need = computeNeedMatrix(state.max, state.allocation);
  const processNeed = need[processIndex]!;

  // Stage 1: Request <= Need[i]
  const needExceeded = request.some((req, j) => req > processNeed[j]!);
  if (needExceeded) {
    const stages: ResourceRequestCheckStage[] = [
      {
        stage: 'NEED_CHECK',
        label: `Request <= Need[${pid}]`,
        passed: false,
        detail: `Request [${request.join(', ')}] exceeds declared remaining Need [${processNeed.join(', ')}].`,
      },
      {
        stage: 'AVAILABLE_CHECK',
        label: 'Request <= Available',
        passed: null,
        detail: 'Skipped because request exceeded maximum claim.',
      },
      {
        stage: 'SAFETY_CHECK',
        label: 'Tentative Allocation Safety Check',
        passed: null,
        detail: 'Skipped because request exceeded maximum claim.',
      },
    ];

    return {
      processIndex,
      pid,
      request: [...request],
      outcome: 'EXCEEDED_NEED',
      stages,
      tentativeState: null,
      safetyResult: null,
      explanation: `Error: ${pid} requested [${request.join(', ')}], which exceeds its remaining Need [${processNeed.join(', ')}].`,
    };
  }

  // Stage 2: Request <= Available
  const insufficientAvail = request.some((req, j) => req > state.available[j]!);
  if (insufficientAvail) {
    const stages: ResourceRequestCheckStage[] = [
      {
        stage: 'NEED_CHECK',
        label: `Request <= Need[${pid}]`,
        passed: true,
        detail: `Request [${request.join(', ')}] <= Need [${processNeed.join(', ')}].`,
      },
      {
        stage: 'AVAILABLE_CHECK',
        label: 'Request <= Available',
        passed: false,
        detail: `Request [${request.join(', ')}] exceeds currently Available [${state.available.join(', ')}].`,
      },
      {
        stage: 'SAFETY_CHECK',
        label: 'Tentative Allocation Safety Check',
        passed: null,
        detail: 'Skipped because resources are not immediately available.',
      },
    ];

    return {
      processIndex,
      pid,
      request: [...request],
      outcome: 'MUST_WAIT',
      stages,
      tentativeState: null,
      safetyResult: null,
      explanation: `${pid} must wait: requested [${request.join(', ')}] exceeds Available [${state.available.join(', ')}].`,
    };
  }

  // Stage 3: Tentative Allocation + Safety Check
  const tentativeState: BankersStateInput = {
    processIds: [...state.processIds],
    resourceIds: [...state.resourceIds],
    available: state.available.map((avail, j) => avail - request[j]!),
    allocation: state.allocation.map((row, i) =>
      i === processIndex ? row.map((a, j) => a + request[j]!) : [...row]
    ),
    max: state.max.map((row) => [...row]),
  };

  const safetyResult = runBankersSafety(tentativeState);
  const granted = safetyResult.isSafe;

  const stages: ResourceRequestCheckStage[] = [
    {
      stage: 'NEED_CHECK',
      label: `Request <= Need[${pid}]`,
      passed: true,
      detail: `Request [${request.join(', ')}] <= Need [${processNeed.join(', ')}].`,
    },
    {
      stage: 'AVAILABLE_CHECK',
      label: 'Request <= Available',
      passed: true,
      detail: `Request [${request.join(', ')}] <= Available [${state.available.join(', ')}].`,
    },
    {
      stage: 'SAFETY_CHECK',
      label: 'Tentative Allocation Safety Check',
      passed: granted,
      detail: granted
        ? `Resulting state is SAFE with sequence: ${safetyResult.safeSequence.join(' → ')}.`
        : `Resulting state is UNSAFE (unfinished: ${safetyResult.unfinishedPids.join(', ')}) — allocation rolled back.`,
    },
  ];

  return {
    processIndex,
    pid,
    request: [...request],
    outcome: granted ? 'GRANTED' : 'DENIED_UNSAFE',
    stages,
    tentativeState,
    safetyResult,
    explanation: granted
      ? `Request granted for ${pid}! Resulting state is SAFE (${safetyResult.safeSequence.join(' → ')}).`
      : `Request denied for ${pid} and rolled back: granting [${request.join(', ')}] would leave the system in an UNSAFE state.`,
  };
}

/**
 * Mulberry32 deterministic PRNG for seeded Banker's state generation.
 */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

/**
 * Generates a valid, deterministic (when seeded) Banker's Algorithm state.
 */
export function generateRandomBankersState(
  options: Partial<RandomBankersOptions> = {}
): BankersStateInput {
  const processCount = Math.max(
    MIN_BANKERS_PROCESSES,
    Math.min(MAX_BANKERS_PROCESSES, Math.floor(options.processCount ?? 5))
  );
  const resourceCount = Math.max(
    MIN_BANKERS_RESOURCES,
    Math.min(MAX_BANKERS_RESOURCES, Math.floor(options.resourceCount ?? 3))
  );
  const maxInstances = Math.max(2, Math.min(15, Math.floor(options.maxInstances ?? 8)));
  const rng = options.seed !== undefined ? createRng(options.seed) : () => Math.random();

  const processIds = Array.from({ length: processCount }, (_, i) => `P${i}`);
  const resourceIds = Array.from({ length: resourceCount }, (_, j) =>
    String.fromCharCode(65 + j)
  );

  const max: number[][] = [];
  const allocation: number[][] = [];

  for (let i = 0; i < processCount; i += 1) {
    const maxRow: number[] = [];
    const allocRow: number[] = [];
    for (let j = 0; j < resourceCount; j += 1) {
      const m = randInt(rng, 1, maxInstances);
      const a = randInt(rng, 0, Math.floor(m * 0.65));
      maxRow.push(m);
      allocRow.push(a);
    }
    max.push(maxRow);
    allocation.push(allocRow);
  }

  const available = Array.from({ length: resourceCount }, () =>
    randInt(rng, 1, Math.max(2, Math.floor(maxInstances * 0.6)))
  );

  return { processIds, resourceIds, allocation, max, available };
}
