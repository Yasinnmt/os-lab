export interface V2ReferenceDoc {
  id: string;
  module: 'memory' | 'deadlock' | 'synchronization';
  name: string;
  fullName: string;
  categoryBadge: string;
  route: '/memory' | '/deadlock' | '/synchronization';
  selectionPrinciple: string;
  howItWorks: string;
  formula?: string;
  advantages: readonly string[];
  limitations: readonly string[];
}

export const V2_REFERENCES: readonly V2ReferenceDoc[] = [
  // Memory Management
  {
    id: 'mem-pr-fifo-opt-lru',
    module: 'memory',
    name: 'FIFO / OPT / LRU',
    fullName: 'Core Page Replacement Policies',
    categoryBadge: 'Page Replacement',
    route: '/memory',
    selectionPrinciple:
      'FIFO evicts oldest loaded; OPT evicts farthest future use (FIFO tie-breaker); LRU evicts oldest last-access timestamp.',
    howItWorks:
      'When a referenced page is absent from physical frames (Page Fault) and no empty frame exists, the replacement policy selects a victim frame to evict. OPT provides the theoretical lower bound on faults.',
    formula: 'Fault Rate = (Page Faults / Total References) × 100%',
    advantages: [
      'OPT establishes the optimal benchmark for evaluating online algorithms.',
      'LRU exploits temporal locality and is a stack algorithm (immune to Belady’s Anomaly).',
      'FIFO is trivial to implement with a circular queue.',
    ],
    limitations: [
      'FIFO suffers from Belady’s Anomaly (more frames can yield more faults).',
      'OPT requires future knowledge and cannot be implemented in real OS kernels.',
      'Exact LRU requires hardware timestamps or stack updates on every memory reference.',
    ],
  },
  {
    id: 'mem-pr-clock-lfu',
    module: 'memory',
    name: 'Clock & LFU',
    fullName: 'Second-Chance Clock & Least Frequently Used',
    categoryBadge: 'Page Replacement',
    route: '/memory',
    selectionPrinciple:
      'Clock scans circularly clearing R=1 to R=0 until finding R=0; LFU evicts lowest access count (LRU tie-breaker).',
    howItWorks:
      'Clock approximates LRU cheaply using a single hardware reference bit (R) per frame and a circular pointer. Hits set R=1 without moving the hand. LFU tracks per-page access frequencies in memory.',
    advantages: [
      'Clock achieves near-LRU performance with minimal hardware overhead.',
      'LFU protects heavily reused hot pages even across short bursts of cold scans.',
    ],
    limitations: [
      'Clock can degenerate toward FIFO when all reference bits are set.',
      'LFU can retain stale pages with high historical counts unless frequency aging is added.',
    ],
  },
  {
    id: 'mem-contiguous',
    module: 'memory',
    name: 'First / Best / Worst / Next Fit',
    fullName: 'Contiguous Memory Allocation & Compaction',
    categoryBadge: 'Allocation',
    route: '/memory',
    selectionPrinciple:
      'Selects a free hole large enough for the request; immediately coalesces adjacent holes on Deallocate.',
    howItWorks:
      'First Fit scans from address 0; Next Fit resumes from the previous allocation end; Best Fit picks the tightest hole; Worst Fit picks the largest hole. Compaction relocates all allocated blocks to address 0.',
    formula: 'External Fragmentation (%) = ((Total Free − Largest Free Hole) / Total Free) × 100%',
    advantages: [
      'First Fit and Next Fit are fast in practice.',
      'Immediate coalescing reduces fragmentation automatically on process exit.',
      'Compaction completely eliminates external fragmentation into one contiguous hole.',
    ],
    limitations: [
      'Best Fit tends to leave tiny unusable sliver holes.',
      'Compaction is expensive because it requires dynamic relocation and pausing processes.',
    ],
  },

  // Deadlock
  {
    id: 'dl-bankers',
    module: 'deadlock',
    name: "Banker's Algorithm",
    fullName: 'Dijkstra’s Deadlock Avoidance Algorithm',
    categoryBadge: 'Avoidance',
    route: '/deadlock',
    selectionPrinciple:
      'Grants a resource request only if the resulting tentative state admits a valid Safe Sequence.',
    howItWorks:
      'Computes Need = Max − Allocation. The Safety Algorithm initializes Work = Available and repeatedly finishes processes in ascending PID order with Need[i] <= Work, reclaiming their Allocation into Work.',
    formula: 'Need[i][j] = Max[i][j] − Allocation[i][j];  Safe iff ∀i, Finish[i] = true',
    advantages: [
      'Mathematically guarantees the system never enters an unsafe or deadlocked state.',
      'Rejects unsafe requests before allocation via tentative simulation and rollback.',
    ],
    limitations: [
      'Requires processes to declare their maximum resource claim in advance.',
      'Assumes fixed process and resource counts with O(m · n²) check overhead.',
    ],
  },
  {
    id: 'dl-rag-coffman',
    module: 'deadlock',
    name: 'RAG & 4 Coffman Conditions',
    fullName: 'Deadlock Detection & Prevention',
    categoryBadge: 'Detection & Prevention',
    route: '/deadlock',
    selectionPrinciple:
      'Single-instance RAG uses Wait-For cycle detection; Multi-instance RAG uses matrix reduction; Prevention breaks 1 of 4 Coffman conditions.',
    howItWorks:
      'In a single-instance RAG, a cycle is necessary and sufficient for deadlock. In multi-instance RAGs, a cycle is necessary but NOT sufficient — matrix reduction verifies whether non-blocked processes can release instances.',
    advantages: [
      'Matrix reduction eliminates false positives on safe multi-instance cycles.',
      'Breaking Circular Wait via strict lock ordering is widely used in production OS kernels.',
    ],
    limitations: [
      'Detection incurs periodic scan overhead and requires recovery (process termination or preemption).',
      'Breaking Hold & Wait or Mutual Exclusion is often impractical for general workloads.',
    ],
  },

  // Process Synchronization
  {
    id: 'sync-mutex-sem',
    module: 'synchronization',
    name: 'Mutex & Semaphores',
    fullName: 'Critical Section & FIFO Wait Queues',
    categoryBadge: 'Primitives',
    route: '/synchronization',
    selectionPrinciple:
      'Atomic LOCK/UNLOCK and WAIT(P)/SIGNAL(V) protect shared state with deterministic FIFO blocking queues.',
    howItWorks:
      'Unsynchronized LOAD -> ADD -> STORE interleavings cause Lost Updates and Mutual Exclusion violations. Mutexes enforce single-owner entry, while counting semaphores track available resource slots (empty/full).',
    formula: 'WAIT(S): S = S − 1; if (S < 0) block(FIFO)   |   SIGNAL(S): S = S + 1; if (queue ≠ ∅) wake(front)',
    advantages: [
      'Eliminates busy-waiting by blocking threads in deterministic FIFO queues.',
      'Guarantees Mutual Exclusion and exact shared state consistency.',
    ],
    limitations: [
      'Improper lock ordering or missing UNLOCK/SIGNAL causes Deadlock.',
      'Readers-Preference policies can starve Writers without a Fair Turnstile queue.',
    ],
  },
  {
    id: 'sync-classic-problems',
    module: 'synchronization',
    name: 'Classic Concurrency Problems',
    fullName: 'Producer-Consumer, Readers-Writers & Dining Philosophers',
    categoryBadge: 'Classical Models',
    route: '/synchronization',
    selectionPrinciple:
      'Canonical benchmarks demonstrating bounded buffering, starvation vs fairness, and circular resource deadlock.',
    howItWorks:
      'Producer-Consumer coordinates empty/full/mutex semaphores; Readers-Writers contrasts Readers-Preference against a Fair Turnstile; Dining Philosophers contrasts Naive deadlock against Asymmetric ordering and an N-1 Arbitrator.',
    advantages: [
      'Manual Thread Interleaving exposes exact race and deadlock schedules interactively.',
      'Provides direct templates for real-world thread pools, RW-locks, and lock hierarchies.',
    ],
    limitations: [
      'Concurrency bugs are schedule-dependent and easily missed without systematic interleaving.',
    ],
  },
];
