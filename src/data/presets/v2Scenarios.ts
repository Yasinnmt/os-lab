import {
  type BankersStateInput,
  type CoffmanPreventionConfig,
  type RagGraphInput,
} from '@/core/deadlock/types';
import {
  type AllocationAlgorithmId,
  type AllocationOperation,
  type PageReplacementAlgorithmId,
} from '@/core/memory/types';
import { getProcessColor } from '@/core/scheduling/types/colors';
import {
  type DiningStrategy,
  type ReadersWritersPolicy,
} from '@/core/synchronization/problems';
import { type SyncProblemId } from '@/core/synchronization/types';
import {
  CLASSIC_MULTI_SAFE_CYCLE_RAG,
  CLASSIC_SILBERSCHATZ_BANKERS,
  CLASSIC_SINGLE_INSTANCE_RAG,
} from '@/features/deadlock/stores/deadlockStore';

export type OsModuleFilter =
  | 'all'
  | 'scheduling'
  | 'memory'
  | 'deadlock'
  | 'synchronization';

export type V2PresetScenario =
  | {
      id: string;
      module: 'memory';
      subTab: 'page-replacement';
      name: string;
      description: string;
      learningObjective: string;
      tags: readonly string[];
      frameCount: number;
      referenceString: readonly number[];
      algorithm: PageReplacementAlgorithmId;
    }
  | {
      id: string;
      module: 'memory';
      subTab: 'allocation';
      name: string;
      description: string;
      learningObjective: string;
      tags: readonly string[];
      totalMemory: number;
      operations: readonly AllocationOperation[];
      algorithm: AllocationAlgorithmId;
    }
  | {
      id: string;
      module: 'deadlock';
      subTab: 'bankers';
      name: string;
      description: string;
      learningObjective: string;
      tags: readonly string[];
      state: BankersStateInput;
    }
  | {
      id: string;
      module: 'deadlock';
      subTab: 'rag';
      name: string;
      description: string;
      learningObjective: string;
      tags: readonly string[];
      graph: RagGraphInput;
    }
  | {
      id: string;
      module: 'deadlock';
      subTab: 'coffman';
      name: string;
      description: string;
      learningObjective: string;
      tags: readonly string[];
      config: CoffmanPreventionConfig;
    }
  | {
      id: string;
      module: 'synchronization';
      problem: SyncProblemId;
      name: string;
      description: string;
      learningObjective: string;
      tags: readonly string[];
      overrides: {
        raceUseMutex?: boolean;
        bufferCapacity?: number;
        rwPolicy?: ReadersWritersPolicy;
        philosopherCount?: number;
        diningStrategy?: DiningStrategy;
      };
    };

export const V2_PRESET_SCENARIOS: readonly V2PresetScenario[] = [
  // Memory Management (4)
  {
    id: 'mem-belady',
    module: 'memory',
    subTab: 'page-replacement',
    name: "Belady's Anomaly",
    description:
      'Classic 12-reference sequence where FIFO incurs 9 faults with 3 frames but 10 faults with 4 frames.',
    learningObjective:
      'Observe why FIFO is not a stack algorithm and compare its fault curve against LRU and OPT.',
    tags: ['FIFO', 'OPT', 'LRU', 'Belady'],
    frameCount: 4,
    referenceString: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5],
    algorithm: 'FIFO',
  },
  {
    id: 'mem-locality',
    module: 'memory',
    subTab: 'page-replacement',
    name: 'Locality of Reference',
    description:
      'Workload clustering accesses within a shifting 3-page working set before transitioning to a new phase.',
    learningObjective:
      'Compare how LRU exploits temporal locality far better than FIFO under realistic working sets.',
    tags: ['LRU', 'Working Set', 'Paging'],
    frameCount: 3,
    referenceString: [1, 2, 3, 1, 2, 1, 3, 2, 5, 6, 7, 5, 6, 5, 7, 6],
    algorithm: 'LRU',
  },
  {
    id: 'mem-clock',
    module: 'memory',
    subTab: 'page-replacement',
    name: 'Clock Second Chance',
    description:
      'Targeted re-references that set R=1 bits and force the Clock hand to scan circularly and grant second chances.',
    learningObjective:
      'Trace Clock hand pointer movement, R=1 -> R=0 sweeps, and why hits leave the hand stationary.',
    tags: ['Clock', 'R-bit', 'Second Chance'],
    frameCount: 3,
    referenceString: [1, 2, 3, 2, 4, 2, 5, 4, 6, 2],
    algorithm: 'CLOCK',
  },
  {
    id: 'mem-ext-frag',
    module: 'memory',
    subTab: 'allocation',
    name: 'External Fragmentation & Compaction',
    description:
      'Allocates 4 blocks, frees P1 and P3 to leave non-contiguous holes, fails to allocate P5 (96 KB), then compacts memory.',
    learningObjective:
      'Observe how external fragmentation blocks large allocations despite ample total free memory, and how Compaction resolves it.',
    tags: ['First Fit', 'Coalescing', 'Compaction'],
    totalMemory: 256,
    algorithm: 'FIRST_FIT',
    operations: [
      { id: 'f1', type: 'ALLOCATE', pid: 'P1', size: 64, color: getProcessColor(0) },
      { id: 'f2', type: 'ALLOCATE', pid: 'P2', size: 48, color: getProcessColor(1) },
      { id: 'f3', type: 'ALLOCATE', pid: 'P3', size: 64, color: getProcessColor(2) },
      { id: 'f4', type: 'ALLOCATE', pid: 'P4', size: 32, color: getProcessColor(3) },
      { id: 'f5', type: 'DEALLOCATE', pid: 'P1' },
      { id: 'f6', type: 'DEALLOCATE', pid: 'P3' },
      { id: 'f7', type: 'ALLOCATE', pid: 'P5', size: 96, color: getProcessColor(4) },
      { id: 'f8', type: 'COMPACT' },
      { id: 'f9', type: 'ALLOCATE', pid: 'P5', size: 96, color: getProcessColor(4) },
    ],
  },

  // Deadlock (5)
  {
    id: 'dl-silberschatz-safe',
    module: 'deadlock',
    subTab: 'bankers',
    name: 'Silberschatz Safe State',
    description:
      'Classic 5-process, 3-resource Banker’s Algorithm snapshot with Available = [3, 3, 2].',
    learningObjective:
      'Trace how Work grows as P1, P3, P0, P2, and P4 finish in ascending PID order to form a valid Safe Sequence.',
    tags: ["Banker's", 'Safe Sequence'],
    state: CLASSIC_SILBERSCHATZ_BANKERS,
  },
  {
    id: 'dl-unsafe-request',
    module: 'deadlock',
    subTab: 'bankers',
    name: 'Unsafe State & Tight Resources',
    description:
      'Banker’s snapshot with Available = [1, 0, 0] where no process can satisfy Need <= Work.',
    learningObjective:
      'Inspect bottleneck resource cells when Need[i] > Work and understand why an unsafe state risks deadlock.',
    tags: ["Banker's", 'Unsafe State'],
    state: {
      ...CLASSIC_SILBERSCHATZ_BANKERS,
      available: [1, 0, 0],
    },
  },
  {
    id: 'dl-multi-safe-cycle',
    module: 'deadlock',
    subTab: 'rag',
    name: 'Multi-Instance Safe Cycle',
    description:
      '4-process RAG with 2-instance resources containing a directed cycle that is NOT a deadlock.',
    learningObjective:
      'Distinguish a cycle without deadlock from true deadlock using multi-instance matrix reduction.',
    tags: ['RAG', 'Multi-Instance', 'Safe Cycle'],
    graph: CLASSIC_MULTI_SAFE_CYCLE_RAG,
  },
  {
    id: 'dl-circular-wait',
    module: 'deadlock',
    subTab: 'rag',
    name: 'Circular Wait Deadlock',
    description:
      'Single-instance 3-process RAG where P1, P2, and P3 form a closed wait-for cycle.',
    learningObjective:
      'Verify why a cycle in a single-instance RAG is both necessary and sufficient for deadlock.',
    tags: ['RAG', 'Single-Instance', 'Deadlock'],
    graph: CLASSIC_SINGLE_INSTANCE_RAG,
  },
  {
    id: 'dl-coffman-ordering',
    module: 'deadlock',
    subTab: 'coffman',
    name: 'Coffman Prevention (Lock Ordering)',
    description:
      'Breaks Circular Wait by enforcing strict global resource ordering (R1 < R2).',
    learningObjective:
      'Observe how breaking a single Coffman condition guarantees a deadlock-free trace.',
    tags: ['Coffman', 'Circular Wait', 'Prevention'],
    config: {
      breakMutualExclusion: false,
      breakHoldAndWait: false,
      breakNoPreemption: false,
      breakCircularWait: true,
    },
  },

  // Process Synchronization (4)
  {
    id: 'sync-lost-update',
    module: 'synchronization',
    problem: 'RACE_CONDITION',
    name: 'Lost Update Race Condition',
    description:
      'Two threads execute LOAD -> ADD -> STORE on a shared counter without a mutex.',
    learningObjective:
      'Step through the interleaved critical section to reproduce counter = 1 instead of 2, then enable Mutex.',
    tags: ['Race Condition', 'Lost Update', 'Mutex'],
    overrides: { raceUseMutex: false },
  },
  {
    id: 'sync-bounded-buffer',
    module: 'synchronization',
    problem: 'PRODUCER_CONSUMER',
    name: 'Bounded Buffer Full & Empty',
    description:
      'Two producers and two consumers coordinate over a 3-slot circular buffer using mutex, empty, and full semaphores.',
    learningObjective:
      'Observe FIFO semaphore blocking when the buffer is empty or full without overflowing capacity.',
    tags: ['Producer-Consumer', 'Semaphores', 'Circular Buffer'],
    overrides: { bufferCapacity: 3 },
  },
  {
    id: 'sync-writer-starvation',
    module: 'synchronization',
    problem: 'READERS_WRITERS',
    name: 'Writer Starvation',
    description:
      'Readers-Preference policy where overlapping readers continuously hold rwMutex while Writer W1 waits.',
    learningObjective:
      'Trigger the Writer Starvation warning and compare it against the Fair Turnstile policy.',
    tags: ['Readers-Writers', 'Starvation', 'Turnstile'],
    overrides: { rwPolicy: 'readers-preference' },
  },
  {
    id: 'sync-dining-deadlock',
    module: 'synchronization',
    problem: 'DINING_PHILOSOPHERS',
    name: 'Dining Philosophers Deadlock',
    description:
      'Five philosophers all pick up their left fork simultaneously under the Naive strategy.',
    learningObjective:
      'Reproduce circular wait deadlock on the dining table and resolve it with Asymmetric or Arbitrator strategies.',
    tags: ['Dining Philosophers', 'Deadlock', 'Circular Wait'],
    overrides: { philosopherCount: 5, diningStrategy: 'naive' },
  },
];
