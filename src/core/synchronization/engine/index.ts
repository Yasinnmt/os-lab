import {
  type SyncAnomaly,
  type SyncHistory,
  type SyncPrimitive,
  type SyncSimulationState,
  type SyncThread,
} from '@/core/synchronization/types';

function cloneState(state: SyncSimulationState): SyncSimulationState {
  const primitives: Record<string, SyncPrimitive> = {};
  for (const [k, v] of Object.entries(state.primitives)) {
    primitives[k] = { ...v, waitQueue: [...v.waitQueue] };
  }

  return {
    ...state,
    threads: state.threads.map((t) => ({
      ...t,
      registers: { ...t.registers },
    })),
    primitives,
    shared: { ...state.shared },
    buffer: state.buffer
      ? { ...state.buffer, slots: [...state.buffer.slots] }
      : undefined,
    rwResource: state.rwResource
      ? {
          ...state.rwResource,
          activeReaders: [...state.rwResource.activeReaders],
          waitingWriters: [...state.rwResource.waitingWriters],
        }
      : undefined,
    diningTable: state.diningTable
      ? { ...state.diningTable, forkOwners: [...state.diningTable.forkOwners] }
      : undefined,
    anomalies: state.anomalies.map((a) => ({ ...a })),
    events: state.events.map((e) => ({ ...e })),
    curatedSchedule: [...state.curatedSchedule],
  };
}

function addAnomalyOnce(
  anomalies: SyncAnomaly[],
  kind: SyncAnomaly['kind'],
  step: number,
  message: string
): void {
  if (!anomalies.some((a) => a.kind === kind)) {
    anomalies.push({ kind, step, message });
  }
}

function findThread(threads: readonly SyncThread[], id: string): SyncThread | undefined {
  return threads.find((t) => t.id === id);
}

/**
 * Pure state-transition function for executing a single atomic instruction of `threadId`.
 * Supports Manual Thread Interleaving ("Be the OS Scheduler") and is called by Auto Playback.
 */
export function stepThread(
  prevState: SyncSimulationState,
  threadId: string,
  mode: 'auto' | 'manual' = 'manual'
): SyncSimulationState {
  const targetOrig = findThread(prevState.threads, threadId);
  if (
    !targetOrig ||
    targetOrig.state === 'Blocked' ||
    targetOrig.state === 'Completed' ||
    targetOrig.pc >= targetOrig.instructions.length
  ) {
    return prevState;
  }

  const next = cloneState(prevState);
  const nextStep = prevState.step + 1;
  next.step = nextStep;

  // Reset previously Running threads back to Ready (unless Blocked/Completed)
  for (const t of next.threads) {
    if (t.state === 'Running') {
      t.state = 'Ready';
    }
    // Increment waitingSteps for blocked threads (used for Writer Starvation warning)
    if (t.state === 'Blocked') {
      t.waitingSteps += 1;
    }
  }

  const thread = next.threads.find((t) => t.id === threadId)!;
  const instr = thread.instructions[thread.pc]!;
  thread.state = 'Running';

  let detail = '';
  let advancePc = true;

  switch (instr.op) {
    case 'LOAD': {
      const val = next.shared[instr.sharedKey] ?? 0;
      thread.registers[instr.reg] = val;
      detail = `${thread.id} loaded ${instr.sharedKey} (${val}) into ${instr.reg}.`;
      break;
    }
    case 'ADD': {
      const prevVal = thread.registers[instr.reg] ?? 0;
      thread.registers[instr.reg] = prevVal + instr.value;
      detail = `${thread.id} computed ${instr.reg} = ${prevVal} + ${instr.value} = ${thread.registers[instr.reg]}.`;
      break;
    }
    case 'STORE': {
      const val = thread.registers[instr.reg] ?? 0;
      const before = next.shared[instr.sharedKey] ?? 0;
      next.shared[instr.sharedKey] = val;
      detail = `${thread.id} stored ${instr.reg} (${val}) into ${instr.sharedKey} (was ${before}).`;
      break;
    }
    case 'LOCK': {
      const prim = next.primitives[instr.syncId];
      if (!prim) throw new Error(`Unknown mutex "${instr.syncId}".`);
      if (prim.owner === null && prim.value > 0) {
        prim.value = 0;
        prim.owner = thread.id;
        detail = `${thread.id} acquired lock ${instr.syncId}.`;
      } else {
        prim.waitQueue = [...prim.waitQueue, thread.id];
        thread.state = 'Blocked';
        thread.blockedOn = instr.syncId;
        if (thread.philosopherState) thread.philosopherState = 'Blocked';
        advancePc = false; // Will retry/enter after unblocking? Wait: on UNLOCK we transfer ownership AND advance pc!
        detail = `${thread.id} blocked waiting for ${instr.syncId} (held by ${prim.owner ?? 'another thread'}).`;
      }
      break;
    }
    case 'UNLOCK': {
      const prim = next.primitives[instr.syncId];
      if (!prim) throw new Error(`Unknown mutex "${instr.syncId}".`);
      if (prim.waitQueue.length > 0) {
        const [nextOwnerId, ...rest] = prim.waitQueue;
        prim.waitQueue = rest;
        prim.owner = nextOwnerId!;
        prim.value = 0;
        const woken = next.threads.find((t) => t.id === nextOwnerId);
        if (woken) {
          woken.state = 'Ready';
          woken.blockedOn = null;
          woken.waitingSteps = 0;
          woken.pc += 1; // Woken thread now owns the lock and moves past LOCK
          if (woken.philosopherState === 'Blocked') woken.philosopherState = 'Hungry';
        }
        detail = `${thread.id} unlocked ${instr.syncId}; transferred ownership to FIFO waiter ${nextOwnerId}.`;
      } else {
        prim.owner = null;
        prim.value = 1;
        detail = `${thread.id} unlocked ${instr.syncId} (now free).`;
      }
      break;
    }
    case 'WAIT': {
      const prim = next.primitives[instr.syncId];
      if (!prim) throw new Error(`Unknown semaphore "${instr.syncId}".`);
      prim.value -= 1;
      if (prim.value < 0) {
        prim.waitQueue = [...prim.waitQueue, thread.id];
        thread.state = 'Blocked';
        thread.blockedOn = instr.syncId;
        if (thread.philosopherState) thread.philosopherState = 'Blocked';
        if (next.rwResource && thread.role === 'Writer' && instr.syncId === 'rwMutex') {
          if (!next.rwResource.waitingWriters.includes(thread.id)) {
            next.rwResource.waitingWriters = [...next.rwResource.waitingWriters, thread.id];
          }
        }
        advancePc = false; // SIGNAL will advance pc when unblocking
        detail = `${thread.id} executed WAIT(${instr.syncId}) -> value=${prim.value}; blocked in FIFO queue.`;
      } else {
        if (next.rwResource && thread.role === 'Writer' && instr.syncId === 'rwMutex') {
          next.rwResource.activeWriter = thread.id;
          next.rwResource.waitingWriters = next.rwResource.waitingWriters.filter(
            (id) => id !== thread.id
          );
        }
        detail = `${thread.id} passed WAIT(${instr.syncId}) -> value=${prim.value}.`;
      }
      break;
    }
    case 'SIGNAL': {
      const prim = next.primitives[instr.syncId];
      if (!prim) throw new Error(`Unknown semaphore "${instr.syncId}".`);
      prim.value += 1;
      if (next.rwResource && thread.role === 'Writer' && instr.syncId === 'rwMutex') {
        if (next.rwResource.activeWriter === thread.id) {
          next.rwResource.activeWriter = null;
        }
      }
      if (prim.waitQueue.length > 0) {
        const [wokenId, ...rest] = prim.waitQueue;
        prim.waitQueue = rest;
        const woken = next.threads.find((t) => t.id === wokenId);
        if (woken) {
          woken.state = 'Ready';
          woken.blockedOn = null;
          woken.waitingSteps = 0;
          woken.pc += 1;
          if (woken.philosopherState === 'Blocked') woken.philosopherState = 'Hungry';
          if (next.rwResource && woken.role === 'Writer' && instr.syncId === 'rwMutex') {
            next.rwResource.activeWriter = woken.id;
            next.rwResource.waitingWriters = next.rwResource.waitingWriters.filter(
              (id) => id !== woken.id
            );
          }
        }
        detail = `${thread.id} executed SIGNAL(${instr.syncId}) -> value=${prim.value}; unblocked FIFO waiter ${wokenId}.`;
      } else {
        detail = `${thread.id} executed SIGNAL(${instr.syncId}) -> value=${prim.value}.`;
      }
      break;
    }
    case 'ENTER_CS': {
      thread.inCriticalSection = true;
      const inCs = next.threads.filter((t) => t.inCriticalSection);
      if (inCs.length > 1) {
        addAnomalyOnce(
          next.anomalies as SyncAnomaly[],
          'MUTUAL_EXCLUSION_VIOLATION',
          nextStep,
          `Mutual Exclusion violated! Threads [${inCs.map((t) => t.id).join(', ')}] are simultaneously inside the Critical Section.`
        );
      }
      detail = `${thread.id} entered Critical Section.`;
      break;
    }
    case 'EXIT_CS': {
      thread.inCriticalSection = false;
      detail = `${thread.id} exited Critical Section.`;
      break;
    }
    case 'PRODUCE': {
      if (next.buffer) {
        const slots = [...next.buffer.slots];
        slots[next.buffer.inPtr] = instr.item;
        const idx = next.buffer.inPtr;
        next.buffer.slots = slots;
        next.buffer.inPtr = (next.buffer.inPtr + 1) % next.buffer.capacity;
        next.buffer.count += 1;
        detail = `${thread.id} produced ${instr.item} into slot[${idx}] (count=${next.buffer.count}/${next.buffer.capacity}).`;
      }
      break;
    }
    case 'CONSUME': {
      if (next.buffer) {
        const slots = [...next.buffer.slots];
        const idx = next.buffer.outPtr;
        const item = slots[idx] ?? 'item';
        slots[idx] = null;
        next.buffer.slots = slots;
        next.buffer.outPtr = (next.buffer.outPtr + 1) % next.buffer.capacity;
        next.buffer.count = Math.max(0, next.buffer.count - 1);
        detail = `${thread.id} consumed ${item} from slot[${idx}] (count=${next.buffer.count}/${next.buffer.capacity}).`;
      }
      break;
    }
    case 'INC_VAR': {
      const val = (next.shared[instr.sharedKey] ?? 0) + 1;
      next.shared[instr.sharedKey] = val;
      detail = `${thread.id} incremented ${instr.sharedKey} to ${val}.`;
      break;
    }
    case 'DEC_VAR': {
      const val = Math.max(0, (next.shared[instr.sharedKey] ?? 0) - 1);
      next.shared[instr.sharedKey] = val;
      detail = `${thread.id} decremented ${instr.sharedKey} to ${val}.`;
      break;
    }
    case 'READER_LOCK_RW': {
      const readCount = next.shared.readCount ?? 0;
      if (readCount === 1) {
        const prim = next.primitives[instr.syncId];
        if (!prim) throw new Error(`Unknown semaphore "${instr.syncId}".`);
        prim.value -= 1;
        if (prim.value < 0) {
          prim.waitQueue = [...prim.waitQueue, thread.id];
          thread.state = 'Blocked';
          thread.blockedOn = instr.syncId;
          advancePc = false;
          detail = `First reader ${thread.id} blocked on WAIT(${instr.syncId}) because a Writer holds the resource.`;
        } else {
          detail = `First reader ${thread.id} acquired ${instr.syncId} (writers blocked while readers active).`;
        }
      } else {
        detail = `${thread.id} skipped WAIT(${instr.syncId}) because readCount=${readCount} (> 1).`;
      }
      break;
    }
    case 'READER_UNLOCK_RW': {
      const readCount = next.shared.readCount ?? 0;
      if (readCount === 0) {
        const prim = next.primitives[instr.syncId];
        if (!prim) throw new Error(`Unknown semaphore "${instr.syncId}".`);
        prim.value += 1;
        if (prim.waitQueue.length > 0) {
          const [wokenId, ...rest] = prim.waitQueue;
          prim.waitQueue = rest;
          const woken = next.threads.find((t) => t.id === wokenId);
          if (woken) {
            woken.state = 'Ready';
            woken.blockedOn = null;
            woken.waitingSteps = 0;
            woken.pc += 1;
            if (next.rwResource && woken.role === 'Writer') {
              next.rwResource.activeWriter = woken.id;
              next.rwResource.waitingWriters = next.rwResource.waitingWriters.filter(
                (id) => id !== woken.id
              );
            }
          }
          detail = `Last reader ${thread.id} signaled ${instr.syncId}, waking ${wokenId}.`;
        } else {
          detail = `Last reader ${thread.id} signaled ${instr.syncId} (now free).`;
        }
      } else {
        detail = `${thread.id} left resource (${readCount} reader(s) still active).`;
      }
      break;
    }
    case 'READ_DOC': {
      if (next.rwResource) {
        if (!next.rwResource.activeReaders.includes(thread.id)) {
          next.rwResource.activeReaders = [...next.rwResource.activeReaders, thread.id];
        }
        next.rwResource.readCompletions += 1;
      }
      detail = `${thread.id} read the shared document concurrently.`;
      break;
    }
    case 'WRITE_DOC': {
      if (next.rwResource) {
        next.rwResource.activeWriter = thread.id;
        next.rwResource.writeCompletions += 1;
      }
      detail = `${thread.id} wrote to the shared document exclusively.`;
      break;
    }
    case 'THINK': {
      thread.philosopherState = 'Thinking';
      detail = `${thread.id} is Thinking.`;
      break;
    }
    case 'HUNGRY': {
      thread.philosopherState = 'Hungry';
      detail = `${thread.id} became Hungry and wants both adjacent forks.`;
      break;
    }
    case 'PICK_FORK': {
      const forkId = `fork-${instr.forkIndex}`;
      const prim = next.primitives[forkId];
      if (!prim) throw new Error(`Unknown fork primitive "${forkId}".`);
      if (prim.owner === null && prim.value > 0) {
        prim.value = 0;
        prim.owner = thread.id;
        if (next.diningTable) {
          const owners = [...next.diningTable.forkOwners];
          owners[instr.forkIndex] = thread.id;
          next.diningTable.forkOwners = owners;
        }
        detail = `${thread.id} picked up Fork ${instr.forkIndex}.`;
      } else {
        prim.waitQueue = [...prim.waitQueue, thread.id];
        thread.state = 'Blocked';
        thread.blockedOn = forkId;
        thread.philosopherState = 'Blocked';
        advancePc = false;
        detail = `${thread.id} blocked waiting for Fork ${instr.forkIndex} (held by ${prim.owner ?? 'another philosopher'}).`;
      }
      break;
    }
    case 'EAT': {
      thread.philosopherState = 'Eating';
      detail = `${thread.id} is Eating with both forks!`;
      break;
    }
    case 'PUT_FORK': {
      const forkId = `fork-${instr.forkIndex}`;
      const prim = next.primitives[forkId];
      if (!prim) throw new Error(`Unknown fork primitive "${forkId}".`);
      if (prim.waitQueue.length > 0) {
        const [nextOwnerId, ...rest] = prim.waitQueue;
        prim.waitQueue = rest;
        prim.owner = nextOwnerId!;
        prim.value = 0;
        if (next.diningTable) {
          const owners = [...next.diningTable.forkOwners];
          owners[instr.forkIndex] = nextOwnerId!;
          next.diningTable.forkOwners = owners;
        }
        const woken = next.threads.find((t) => t.id === nextOwnerId);
        if (woken) {
          woken.state = 'Ready';
          woken.blockedOn = null;
          woken.waitingSteps = 0;
          woken.pc += 1;
          woken.philosopherState = 'Hungry';
        }
        detail = `${thread.id} put down Fork ${instr.forkIndex}; passed to waiting ${nextOwnerId}.`;
      } else {
        prim.owner = null;
        prim.value = 1;
        if (next.diningTable) {
          const owners = [...next.diningTable.forkOwners];
          owners[instr.forkIndex] = null;
          next.diningTable.forkOwners = owners;
        }
        detail = `${thread.id} put down Fork ${instr.forkIndex} (now free).`;
      }
      if (thread.philosopherState === 'Eating') {
        thread.philosopherState = 'Thinking';
      }
      break;
    }
  }

  if (advancePc) {
    thread.pc += 1;
    if (next.rwResource && instr.op === 'DEC_VAR' && instr.sharedKey === 'readCount') {
      next.rwResource.activeReaders = next.rwResource.activeReaders.filter(
        (id) => id !== thread.id
      );
    }
    if (thread.pc >= thread.instructions.length) {
      thread.state = 'Completed';
      thread.inCriticalSection = false;
      if (thread.philosopherState) thread.philosopherState = 'Thinking';
    }
  }

  // Record event
  (next.events as SyncSimulationState['events']) = [
    ...next.events,
    {
      step: nextStep,
      threadId: thread.id,
      instruction: instr.label,
      mode,
      detail,
    },
  ];

  // Detect Starvation Warning (e.g. a Writer waiting >= 6 steps while readers keep progressing)
  for (const t of next.threads) {
    if (t.state === 'Blocked' && t.role === 'Writer' && t.waitingSteps >= 6) {
      addAnomalyOnce(
        next.anomalies as SyncAnomaly[],
        'STARVATION_WARNING',
        nextStep,
        `Writer Starvation warning: ${t.id} has been blocked on ${t.blockedOn} for ${t.waitingSteps} steps while readers keep entering.`
      );
    }
  }

  // Check completion & deadlock
  const incomplete = next.threads.filter((t) => t.state !== 'Completed');
  const runnable = incomplete.filter((t) => t.state !== 'Blocked');

  if (incomplete.length === 0) {
    next.isComplete = true;
    next.isDeadlocked = false;

    // Detect Lost Update Race Condition when all threads finish
    if (
      next.expectedFinalCounter !== undefined &&
      next.shared.counter !== undefined &&
      next.shared.counter !== next.expectedFinalCounter
    ) {
      addAnomalyOnce(
        next.anomalies as SyncAnomaly[],
        'RACE_CONDITION',
        nextStep,
        `Lost Update Race Condition detected! Expected counter = ${next.expectedFinalCounter}, but actual counter = ${next.shared.counter}.`
      );
    }
  } else if (runnable.length === 0) {
    next.isDeadlocked = true;
    next.isComplete = false;
    addAnomalyOnce(
      next.anomalies as SyncAnomaly[],
      'DEADLOCK',
      nextStep,
      `Deadlock detected! All incomplete threads [${incomplete.map((t) => t.id).join(', ')}] are simultaneously Blocked.`
    );
  }

  return next;
}

/**
 * Advances one deterministic step using curated educational schedule (when available)
 * or Round-Robin over runnable threads.
 */
export function stepNextDeterministic(state: SyncSimulationState): SyncSimulationState {
  if (state.isComplete || state.isDeadlocked) return state;

  // Try curated schedule first
  let cursor = state.scheduleCursor;
  while (cursor < state.curatedSchedule.length) {
    const candidateId = state.curatedSchedule[cursor]!;
    cursor += 1;
    const candidate = findThread(state.threads, candidateId);
    if (
      candidate &&
      candidate.state !== 'Blocked' &&
      candidate.state !== 'Completed' &&
      candidate.pc < candidate.instructions.length
    ) {
      const next = stepThread(state, candidateId, 'auto');
      return { ...next, scheduleCursor: cursor };
    }
  }

  // Fallback: deterministic Round-Robin over runnable threads
  const count = state.threads.length;
  for (let offset = 0; offset < count; offset += 1) {
    const idx = (state.rrCursor + offset) % count;
    const t = state.threads[idx]!;
    if (t.state !== 'Blocked' && t.state !== 'Completed' && t.pc < t.instructions.length) {
      const next = stepThread(state, t.id, 'auto');
      return {
        ...next,
        scheduleCursor: cursor,
        rrCursor: (idx + 1) % count,
      };
    }
  }

  return state;
}

export function createSyncHistory(initialState: SyncSimulationState): SyncHistory {
  return {
    states: [initialState],
    currentIndex: 0,
  };
}

export function pushSyncState(
  history: SyncHistory,
  nextState: SyncSimulationState
): SyncHistory {
  if (nextState === history.states[history.currentIndex]) {
    return history;
  }
  const truncated = history.states.slice(0, history.currentIndex + 1);
  return {
    states: [...truncated, nextState],
    currentIndex: truncated.length,
  };
}

export function stepBackSyncHistory(history: SyncHistory): SyncHistory {
  if (history.currentIndex <= 0) return history;
  return {
    ...history,
    currentIndex: history.currentIndex - 1,
  };
}

export function resetSyncHistory(history: SyncHistory): SyncHistory {
  return {
    states: [history.states[0]!],
    currentIndex: 0,
  };
}
