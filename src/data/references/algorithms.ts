import type { SchedulingAlgorithmId, SchedulingClassification } from '@/core/scheduling/types';

export interface AlgorithmReferenceDoc {
  readonly id: SchedulingAlgorithmId;
  readonly name: string;
  readonly fullName: string;
  readonly classification: SchedulingClassification;
  readonly selectionPrinciple: string;
  readonly howItWorks: string;
  readonly formula?: string;
  readonly advantages: readonly string[];
  readonly limitations: readonly string[];
}

export const ALGORITHM_REFERENCES: readonly AlgorithmReferenceDoc[] = [
  {
    id: 'FCFS',
    name: 'FCFS',
    fullName: 'First Come First Served',
    classification: 'non-preemptive',
    selectionPrinciple: 'Selects the ready process with the earliest Arrival Time (PID tie-breaker).',
    howItWorks:
      'Processes enter a FIFO queue in order of arrival. Once the CPU is allocated to a process, it runs uninterrupted until its Burst Time completes.',
    advantages: [
      'Simple to understand and implement with minimal scheduling overhead.',
      'No starvation: every arriving process eventually receives the CPU.',
    ],
    limitations: [
      'Susceptible to the Convoy Effect when a long process blocks shorter jobs behind it.',
      'Often produces high average waiting time compared to shortest-job policies.',
    ],
  },
  {
    id: 'SPN',
    name: 'SPN',
    fullName: 'Shortest Process Next (Non-Preemptive SJF)',
    classification: 'non-preemptive',
    selectionPrinciple:
      'Selects the available ready process with the smallest original Burst Time.',
    howItWorks:
      'Whenever the CPU becomes free, the scheduler inspects all currently arrived ready processes and chooses the one with the shortest total CPU burst. Once started, it runs to completion.',
    advantages: [
      'Minimizes average waiting time among non-preemptive algorithms when burst times are known.',
      'Eliminates the convoy effect for short jobs once the CPU becomes available.',
    ],
    limitations: [
      'Can cause starvation for long processes if short processes continuously arrive.',
      'Requires knowing or accurately predicting process burst times in advance.',
    ],
  },
  {
    id: 'HRRN',
    name: 'HRRN',
    fullName: 'Highest Response Ratio Next',
    classification: 'non-preemptive',
    selectionPrinciple:
      'At each scheduling decision, computes the Response Ratio for all ready processes and selects the highest.',
    howItWorks:
      'Balances burst length against waiting time. Short jobs start with high priority, but as longer jobs wait in the Ready Queue their waiting time grows, increasing their response ratio until they are selected.',
    formula: 'Response Ratio (RR) = (Waiting Time + Burst Time) / Burst Time = 1 + (W / BT)',
    advantages: [
      'Prevents starvation of long processes by naturally aging waiting jobs.',
      'Achieves a strong balance between FCFS fairness and SPN efficiency.',
    ],
    limitations: [
      'Non-preemptive: cannot interrupt a long running process when a very short job arrives.',
      'Requires recalculating response ratios at each dispatch and knowing burst times.',
    ],
  },
  {
    id: 'RR',
    name: 'RR',
    fullName: 'Round Robin',
    classification: 'preemptive',
    selectionPrinciple:
      'Dispatches the process at the front of a FIFO Ready Queue for at most one configured Time Quantum.',
    howItWorks:
      'Each ready process executes for up to Time Quantum (Q) units. If it completes within Q, it exits immediately. If it still has remaining burst time when Q expires, newly arriving processes at that boundary enter the Ready Queue first, and the interrupted process is placed at the back.',
    advantages: [
      'Provides low and predictable Response Time for interactive workloads.',
      'Fair CPU sharing with no starvation.',
    ],
    limitations: [
      'Sensitive to Time Quantum selection: too small increases context switches; too large degrades toward FCFS.',
      'Higher average turnaround time than SRTF or SPN when burst lengths vary widely.',
    ],
  },
  {
    id: 'SRTF',
    name: 'SRTF',
    fullName: 'Shortest Remaining Time First',
    classification: 'preemptive',
    selectionPrinciple:
      'Always executes the ready process with the smallest remaining Burst Time; preempts only when a newly arrived process has strictly less remaining time.',
    howItWorks:
      'The preemptive counterpart to SPN. Whenever a new process arrives, its burst time is compared against the remaining time of the currently running process. If strictly shorter, the running process is preempted and returned to the Ready Queue.',
    advantages: [
      'Provably optimal minimum average waiting time when context switch overhead is zero.',
      'Short jobs receive immediate CPU attention upon arrival.',
    ],
    limitations: [
      'Long processes can suffer starvation under steady streams of short arrivals.',
      'Frequent preemptions increase context switching overhead when switching cost is nonzero.',
    ],
  },
] as const;
