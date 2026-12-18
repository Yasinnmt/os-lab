import {
  DEFAULT_CONTEXT_SWITCH_OVERHEAD,
  DEFAULT_QUANTUM,
  SEGMENT_COLORS,
  type CandidateEvaluation,
  type DecisionExplanation,
  type ExecutionSegment,
  type ProcessInput,
  type ProcessRuntimeState,
  type SchedulingAlgorithmId,
  type SchedulingConfig,
  type SimulationEvent,
  type SimulationEventType,
  type SimulationResult,
  type SimulationStepSnapshot,
} from '@/core/scheduling/types';
import { validateSimulationInput } from '@/core/validation';

export interface MutableProcessState {
  pid: string;
  arrivalTime: number;
  burstTime: number;
  color: string;
  remainingTime: number;
  state: 'new' | 'ready' | 'running' | 'completed';
  firstStartTime: number | null;
  completionTime: number | null;
}

export interface PolicySelection {
  selectedPid: string;
  explanation: DecisionExplanation;
}

export interface SchedulingPolicy {
  readonly id: SchedulingAlgorithmId;
  readonly isPreemptive: boolean;
  /**
   * Selects the next process to run from the readyQueue at `time`.
   * Must not mutate `readyQueue` (the kernel removes the selected PID from readyQueue).
   */
  selectNext(
    readyQueue: readonly string[],
    processMap: ReadonlyMap<string, MutableProcessState>,
    time: number
  ): PolicySelection;
  /**
   * Returns an ordered copy of the ready queue representing the policy's priority order
   * for display in the Ready Queue visualization.
   */
  orderReadyQueue(
    readyQueue: readonly string[],
    processMap: ReadonlyMap<string, MutableProcessState>,
    time: number
  ): string[];
  /**
   * For preemptive non-quantum policies (e.g., SRTF), decides whether `runningPid`
   * should be preempted by a candidate in `readyQueue` at `time`.
   */
  shouldPreempt?(
    runningPid: string,
    readyQueue: readonly string[],
    processMap: ReadonlyMap<string, MutableProcessState>,
    time: number
  ): { preempt: boolean; reason?: string };
}

/**
 * Deterministic natural PID comparison (e.g., P2 < P10).
 */
export function comparePid(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

/**
 * Deterministic tie-breaker per PRD D-01:
 * Primary: earlier Arrival Time; Secondary: PID natural order.
 */
export function compareByArrivalThenPid(
  a: Pick<MutableProcessState, 'arrivalTime' | 'pid'>,
  b: Pick<MutableProcessState, 'arrivalTime' | 'pid'>
): number {
  if (a.arrivalTime !== b.arrivalTime) {
    return a.arrivalTime - b.arrivalTime;
  }
  return comparePid(a.pid, b.pid);
}

/**
 * Calculates Response Ratio: (Waiting Time + Burst Time) / Burst Time.
 */
export function calculateResponseRatio(waitingTime: number, burstTime: number): number {
  return (waitingTime + burstTime) / burstTime;
}

export function buildCandidateEvaluations(
  readyQueue: readonly string[],
  processMap: ReadonlyMap<string, MutableProcessState>,
  time: number,
  includeResponseRatio = false
): CandidateEvaluation[] {
  return readyQueue.map((pid) => {
    const proc = processMap.get(pid)!;
    const executed = proc.burstTime - proc.remainingTime;
    const waitingTime = Math.max(0, time - proc.arrivalTime - executed);
    return {
      pid: proc.pid,
      arrivalTime: proc.arrivalTime,
      burstTime: proc.burstTime,
      remainingTime: proc.remainingTime,
      waitingTime,
      ...(includeResponseRatio
        ? { responseRatio: calculateResponseRatio(waitingTime, proc.burstTime) }
        : {}),
    };
  });
}

const MAX_SIMULATION_STEPS = 100_000;

/**
 * Pure deterministic discrete-event simulation kernel shared by all 5 algorithms.
 * Never mutates input processes or config.
 */
export function executeSchedulingPolicy(
  inputProcesses: readonly ProcessInput[],
  policy: SchedulingPolicy,
  partialConfig?: Partial<Omit<SchedulingConfig, 'algorithm'>>
): SimulationResult {
  const config: SchedulingConfig = {
    algorithm: policy.id,
    quantum: partialConfig?.quantum ?? DEFAULT_QUANTUM,
    contextSwitchOverhead:
      partialConfig?.contextSwitchOverhead ?? DEFAULT_CONTEXT_SWITCH_OVERHEAD,
  };

  const validation = validateSimulationInput(inputProcesses, config);
  if (!validation.valid) {
    const summary = validation.errors.map((e) => e.message).join(' ');
    throw new Error(`Invalid simulation input: ${summary}`);
  }

  // Deep-copy inputs so caller data is never mutated
  const clonedInputs: ProcessInput[] = inputProcesses.map((p) => ({
    pid: p.pid.trim(),
    arrivalTime: p.arrivalTime,
    burstTime: p.burstTime,
    color: p.color,
  }));

  const processMap = new Map<string, MutableProcessState>();
  const orderedPids: string[] = [];

  for (const p of clonedInputs) {
    processMap.set(p.pid, {
      pid: p.pid,
      arrivalTime: p.arrivalTime,
      burstTime: p.burstTime,
      color: p.color,
      remainingTime: p.burstTime,
      state: 'new',
      firstStartTime: null,
      completionTime: null,
    });
    orderedPids.push(p.pid);
  }

  // Processes sorted by arrivalTime then PID for deterministic arrival ingestion
  const arrivalOrder = [...clonedInputs].sort(compareByArrivalThenPid);
  let nextArrivalIdx = 0;

  let time = 0;
  let runningPid: string | null = null;
  let lastDispatchedPid: string | null = null;
  let quantumUsed = 0;
  let completedCount = 0;
  let contextSwitchCount = 0;

  const readyQueue: string[] = [];
  const segments: ExecutionSegment[] = [];
  const events: SimulationEvent[] = [];
  const snapshots: SimulationStepSnapshot[] = [];

  let eventCounter = 0;
  let segmentCounter = 0;
  let stepEvents: SimulationEvent[] = [];

  const recordEvent = (
    eventTime: number,
    type: SimulationEventType,
    pid: string | null,
    message: string,
    reason?: string,
    details?: Record<string, string | number>
  ): void => {
    eventCounter += 1;
    const ev: SimulationEvent = {
      id: `evt-${eventCounter}`,
      time: eventTime,
      type,
      pid,
      message,
      ...(reason ? { reason } : {}),
      ...(details ? { details } : {}),
    };
    events.push(ev);
    stepEvents.push(ev);
  };

  const appendSegment = (
    kind: ExecutionSegment['kind'],
    pid: string | null,
    startTime: number,
    endTime: number,
    color: string,
    extra?: { fromPid?: string | null; toPid?: string | null }
  ): void => {
    if (endTime <= startTime) return;
    const prev = segments[segments.length - 1];
    // Merge adjacent identical process or idle segments so the Gantt Chart stays clean
    if (
      prev &&
      prev.kind === kind &&
      prev.pid === pid &&
      prev.endTime === startTime &&
      kind !== 'context-switch'
    ) {
      segments[segments.length - 1] = {
        ...prev,
        endTime,
        duration: endTime - prev.startTime,
      };
      return;
    }
    segmentCounter += 1;
    segments.push({
      id: `seg-${segmentCounter}`,
      kind,
      pid,
      startTime,
      endTime,
      duration: endTime - startTime,
      color,
      ...(extra?.fromPid !== undefined ? { fromPid: extra.fromPid } : {}),
      ...(extra?.toPid !== undefined ? { toPid: extra.toPid } : {}),
    });
  };

  const buildProcessSnapshots = (currentTime: number): ProcessRuntimeState[] => {
    const includeRatio = policy.id === 'HRRN';
    return orderedPids.map((pid) => {
      const p = processMap.get(pid)!;
      const executed = p.burstTime - p.remainingTime;
      const effectiveTime =
        p.completionTime !== null ? p.completionTime : currentTime;
      const waitingTime =
        p.state === 'new' ? 0 : Math.max(0, effectiveTime - p.arrivalTime - executed);
      return {
        pid: p.pid,
        arrivalTime: p.arrivalTime,
        burstTime: p.burstTime,
        color: p.color,
        remainingTime: p.remainingTime,
        state: p.state,
        firstStartTime: p.firstStartTime,
        completionTime: p.completionTime,
        waitingTime,
        ...(includeRatio && p.state === 'ready'
          ? { responseRatio: calculateResponseRatio(waitingTime, p.burstTime) }
          : {}),
      };
    });
  };

  const pushSnapshot = (
    explanation: DecisionExplanation | null,
    isComplete = false
  ): void => {
    const displayQueue = policy.orderReadyQueue(readyQueue, processMap, time);
    snapshots.push({
      stepIndex: snapshots.length,
      time,
      runningPid,
      readyQueue: displayQueue,
      processes: buildProcessSnapshots(time),
      segments: segments.map((s) => ({ ...s })),
      events: [...events],
      latestEvents: [...stepEvents],
      explanation,
      isComplete,
    });
    stepEvents = [];
  };

  const ingestArrivalsUpTo = (targetTime: number): ProcessInput[] => {
    const arrived: ProcessInput[] = [];
    while (
      nextArrivalIdx < arrivalOrder.length &&
      arrivalOrder[nextArrivalIdx]!.arrivalTime <= targetTime
    ) {
      const arriving = arrivalOrder[nextArrivalIdx]!;
      nextArrivalIdx += 1;
      const proc = processMap.get(arriving.pid)!;
      proc.state = 'ready';
      readyQueue.push(proc.pid);
      arrived.push(arriving);
      recordEvent(
        arriving.arrivalTime,
        'PROCESS_ARRIVED',
        proc.pid,
        `${proc.pid} arrived (BT=${proc.burstTime}) and entered the Ready Queue.`,
        undefined,
        { arrivalTime: arriving.arrivalTime, burstTime: proc.burstTime }
      );
    }
    return arrived;
  };

  // Initial arrivals at t = 0
  ingestArrivalsUpTo(0);
  pushSnapshot(null, false);

  let iterations = 0;

  while (completedCount < clonedInputs.length) {
    iterations += 1;
    if (iterations > MAX_SIMULATION_STEPS) {
      throw new Error('Simulation exceeded maximum safety iteration limit.');
    }

    // 1. If CPU has no running process, select one or advance through Idle
    if (runningPid === null) {
      if (readyQueue.length === 0) {
        // Advance to next process arrival (CPU Idle)
        const nextArrival = arrivalOrder[nextArrivalIdx];
        if (!nextArrival) {
          break;
        }
        const idleStart = time;
        const idleEnd = nextArrival.arrivalTime;
        appendSegment('idle', null, idleStart, idleEnd, SEGMENT_COLORS.idle);
        recordEvent(
          idleStart,
          'CPU_IDLE',
          null,
          `CPU idle from t=${idleStart} to t=${idleEnd} (no ready processes).`,
          'Ready Queue is empty.',
          { startTime: idleStart, endTime: idleEnd, duration: idleEnd - idleStart }
        );
        time = idleEnd;
        // Per D-04: after Idle, dispatching a process is not a process-to-process switch
        lastDispatchedPid = null;
        ingestArrivalsUpTo(time);
        pushSnapshot(
          {
            time,
            algorithm: policy.id,
            selectedPid: null,
            summary: `CPU was idle until t=${time} when new process(es) arrived.`,
          },
          false
        );
        continue;
      }

      // Select next process according to policy
      const { selectedPid, explanation } = policy.selectNext(
        readyQueue,
        processMap,
        time
      );

      // Remove selectedPid from readyQueue
      const qIdx = readyQueue.indexOf(selectedPid);
      if (qIdx !== -1) {
        readyQueue.splice(qIdx, 1);
      }

      // Context switch check (D-03, D-04, D-05):
      // Direct process-to-process switch when lastDispatchedPid !== null && lastDispatchedPid !== selectedPid
      const isProcessSwitch =
        lastDispatchedPid !== null && lastDispatchedPid !== selectedPid;

      if (isProcessSwitch) {
        contextSwitchCount += 1;
        if (config.contextSwitchOverhead > 0) {
          const csStart = time;
          const csEnd = time + config.contextSwitchOverhead;
          const fromPid = lastDispatchedPid;
          recordEvent(
            csStart,
            'CONTEXT_SWITCH_STARTED',
            selectedPid,
            `Context switch from ${fromPid} to ${selectedPid} (duration=${config.contextSwitchOverhead}).`,
            `Switching CPU context from ${fromPid} to ${selectedPid}.`,
            {
              fromPid: fromPid ?? '',
              toPid: selectedPid,
              duration: config.contextSwitchOverhead,
            }
          );
          appendSegment(
            'context-switch',
            null,
            csStart,
            csEnd,
            SEGMENT_COLORS.contextSwitch,
            { fromPid, toPid: selectedPid }
          );
          time = csEnd;
          // Per D-05: processes arriving during the switch enter Ready Queue, but selectedPid still runs
          ingestArrivalsUpTo(time);
          recordEvent(
            time,
            'CONTEXT_SWITCH_COMPLETED',
            selectedPid,
            `Context switch to ${selectedPid} completed at t=${time}.`
          );
        }
      }

      // Dispatch selectedPid
      const proc = processMap.get(selectedPid)!;
      const isFirstStart = proc.firstStartTime === null;
      if (isFirstStart) {
        proc.firstStartTime = time;
      }
      proc.state = 'running';
      runningPid = selectedPid;
      lastDispatchedPid = selectedPid;
      quantumUsed = 0;

      recordEvent(
        time,
        isFirstStart ? 'PROCESS_STARTED' : 'PROCESS_RESUMED',
        selectedPid,
        isFirstStart
          ? `${selectedPid} started execution at t=${time} (remaining=${proc.remainingTime}).`
          : `${selectedPid} resumed execution at t=${time} (remaining=${proc.remainingTime}).`,
        explanation.summary
      );
      pushSnapshot(explanation, false);
    }

    // 2. Execute the running process until the next event boundary
    const current = processMap.get(runningPid)!;
    const timeToCompletion = current.remainingTime;
    const timeToQuantumExpiry =
      policy.id === 'RR' ? config.quantum - quantumUsed : Number.POSITIVE_INFINITY;
    const nextArrivalTime =
      nextArrivalIdx < arrivalOrder.length
        ? arrivalOrder[nextArrivalIdx]!.arrivalTime
        : Number.POSITIVE_INFINITY;
    const timeToNextArrival = nextArrivalTime - time;

    const delta = Math.min(timeToCompletion, timeToQuantumExpiry, timeToNextArrival);
    if (delta <= 0 || !Number.isFinite(delta)) {
      throw new Error(`Invalid simulation time step delta=${delta} at t=${time}.`);
    }

    const segStart = time;
    const segEnd = time + delta;
    appendSegment('process', current.pid, segStart, segEnd, current.color);
    current.remainingTime -= delta;
    quantumUsed += delta;
    time = segEnd;

    // Ingest any processes arriving at the new time BEFORE quantum requeue (PRD D-02)
    const newlyArrived = ingestArrivalsUpTo(time);

    // 3. Check completion
    if (current.remainingTime === 0) {
      current.state = 'completed';
      current.completionTime = time;
      completedCount += 1;
      const finishedPid = current.pid;
      runningPid = null;
      quantumUsed = 0;

      recordEvent(
        time,
        'PROCESS_COMPLETED',
        finishedPid,
        `${finishedPid} completed at t=${time}.`
      );

      const allDone = completedCount === clonedInputs.length;
      if (allDone) {
        recordEvent(
          time,
          'SIMULATION_COMPLETED',
          null,
          `All ${clonedInputs.length} processes completed at t=${time}.`
        );
      }

      pushSnapshot(
        {
          time,
          algorithm: policy.id,
          selectedPid: null,
          summary: `${finishedPid} finished its remaining burst time at t=${time}.`,
        },
        allDone
      );
      continue;
    }

    // 4. Check Round Robin quantum expiration
    if (policy.id === 'RR' && quantumUsed >= config.quantum) {
      const preemptedPid = current.pid;
      current.state = 'ready';
      // D-02: newly arrived processes at `time` were already pushed to readyQueue above
      readyQueue.push(preemptedPid);
      runningPid = null;
      quantumUsed = 0;

      recordEvent(
        time,
        'QUANTUM_EXPIRED',
        preemptedPid,
        `${preemptedPid} quantum (${config.quantum}) expired at t=${time} with ${current.remainingTime} remaining; moved to back of Ready Queue.`
      );
      pushSnapshot(
        {
          time,
          algorithm: policy.id,
          selectedPid: null,
          summary: `${preemptedPid} used its full time quantum (${config.quantum}) and was requeued with ${current.remainingTime} remaining.`,
        },
        false
      );
      continue;
    }

    // 5. Check preemption for preemptive non-quantum policies (e.g., SRTF)
    if (policy.isPreemptive && policy.shouldPreempt && readyQueue.length > 0) {
      const check = policy.shouldPreempt(runningPid, readyQueue, processMap, time);
      if (check.preempt) {
        const preemptedPid = current.pid;
        current.state = 'ready';
        readyQueue.push(preemptedPid);
        runningPid = null;
        quantumUsed = 0;

        recordEvent(
          time,
          'PROCESS_PREEMPTED',
          preemptedPid,
          `${preemptedPid} was preempted at t=${time} (remaining=${current.remainingTime}).`,
          check.reason
        );
        pushSnapshot(
          {
            time,
            algorithm: policy.id,
            selectedPid: null,
            summary:
              check.reason ??
              `${preemptedPid} was preempted at t=${time} by a shorter remaining-time process.`,
          },
          false
        );
        continue;
      }
    }

    // 6. Otherwise, a process arrived while current keeps running — record snapshot so Ready Queue updates live
    if (newlyArrived.length > 0) {
      const arrivedList = newlyArrived.map((p) => p.pid).join(', ');
      pushSnapshot(
        {
          time,
          algorithm: policy.id,
          selectedPid: runningPid,
          summary: `${arrivedList} arrived at t=${time}. ${runningPid} continues running (${current.remainingTime} remaining).`,
        },
        false
      );
    }
  }

  return {
    algorithm: policy.id,
    config,
    inputProcesses: clonedInputs,
    segments,
    events,
    snapshots,
    finalProcesses: buildProcessSnapshots(time),
    totalDuration: time,
    contextSwitchCount,
    isComplete: completedCount === clonedInputs.length,
  };
}
