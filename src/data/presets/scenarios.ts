import { getProcessColor, type PresetScenario, type ProcessInput } from '@/core/scheduling/types';

function makeProcess(
  pid: string,
  arrivalTime: number,
  burstTime: number,
  colorIndex: number
): ProcessInput {
  return { pid, arrivalTime, burstTime, color: getProcessColor(colorIndex) };
}

/**
 * All seven required educational preset scenarios from PRD.md FR-03 (T-18).
 */
export const PRESET_SCENARIOS: readonly PresetScenario[] = [
  {
    id: 'basic-scheduling',
    name: 'Basic Scheduling',
    description:
      'A compact four-process workload with staggered arrivals and moderate burst times.',
    learningObjective:
      'Observe how processes move from New to Ready, Running, and Completed, and compare Gantt timelines across algorithms.',
    recommendedAlgorithms: ['FCFS', 'SPN', 'RR'],
    defaultConfig: { algorithm: 'FCFS', quantum: 2, contextSwitchOverhead: 0 },
    processes: [
      makeProcess('P1', 0, 5, 0),
      makeProcess('P2', 1, 3, 1),
      makeProcess('P3', 2, 4, 2),
      makeProcess('P4', 4, 2, 3),
    ],
  },
  {
    id: 'convoy-effect',
    name: 'Convoy Effect',
    description:
      'One CPU-heavy process arrives first, followed immediately by several very short jobs.',
    learningObjective:
      'Observe how FCFS forces short processes to wait behind one long process, inflating average waiting time compared to SPN and SRTF.',
    recommendedAlgorithms: ['FCFS', 'SPN', 'SRTF'],
    defaultConfig: { algorithm: 'FCFS', quantum: 2, contextSwitchOverhead: 0 },
    processes: [
      makeProcess('P1', 0, 14, 0),
      makeProcess('P2', 1, 2, 1),
      makeProcess('P3', 1, 1, 2),
      makeProcess('P4', 2, 2, 3),
    ],
  },
  {
    id: 'short-vs-long-jobs',
    name: 'Short vs Long Jobs',
    description:
      'A mix of long and short processes arriving close together, testing starvation vs fairness.',
    learningObjective:
      'Compare how SPN favors short jobs while HRRN balances burst length against waiting time using Response Ratio.',
    recommendedAlgorithms: ['SPN', 'HRRN', 'FCFS'],
    defaultConfig: { algorithm: 'HRRN', quantum: 2, contextSwitchOverhead: 0 },
    processes: [
      makeProcess('P1', 0, 3, 0),
      makeProcess('P2', 2, 6, 1),
      makeProcess('P3', 4, 4, 2),
      makeProcess('P4', 6, 5, 3),
      makeProcess('P5', 8, 2, 4),
    ],
  },
  {
    id: 'different-arrival-times',
    name: 'Different Arrival Times',
    description:
      'Processes arrive in separated bursts, introducing intentional CPU idle gaps.',
    learningObjective:
      'Understand how arrival times determine Ready Queue membership and how CPU idle intervals affect CPU utilization and throughput.',
    recommendedAlgorithms: ['FCFS', 'SPN', 'HRRN'],
    defaultConfig: { algorithm: 'FCFS', quantum: 2, contextSwitchOverhead: 0 },
    processes: [
      makeProcess('P1', 2, 4, 0),
      makeProcess('P2', 3, 2, 1),
      makeProcess('P3', 10, 3, 2),
      makeProcess('P4', 11, 5, 3),
    ],
  },
  {
    id: 'preemption',
    name: 'Preemption',
    description:
      'Longer processes are interrupted mid-execution by newly arriving shorter processes.',
    learningObjective:
      'Step through SRTF to see exact preemption boundaries, multiple execution segments per process, and the difference between Response Time and Waiting Time.',
    recommendedAlgorithms: ['SRTF', 'SPN'],
    defaultConfig: { algorithm: 'SRTF', quantum: 2, contextSwitchOverhead: 0 },
    processes: [
      makeProcess('P1', 0, 8, 0),
      makeProcess('P2', 1, 4, 1),
      makeProcess('P3', 2, 9, 2),
      makeProcess('P4', 3, 5, 3),
    ],
  },
  {
    id: 'time-quantum-impact',
    name: 'Time Quantum Impact',
    description:
      'Five concurrent processes with varied burst lengths ideal for experimenting with RR quantum values.',
    learningObjective:
      'Adjust Round Robin Time Quantum (e.g., 1, 2, 4, 8) to observe the trade-off between response time and context switch frequency.',
    recommendedAlgorithms: ['RR', 'FCFS'],
    defaultConfig: { algorithm: 'RR', quantum: 2, contextSwitchOverhead: 0 },
    processes: [
      makeProcess('P1', 0, 6, 0),
      makeProcess('P2', 0, 4, 1),
      makeProcess('P3', 0, 8, 2),
      makeProcess('P4', 1, 3, 3),
      makeProcess('P5', 2, 5, 4),
    ],
  },
  {
    id: 'context-switch-overhead',
    name: 'Context Switch Overhead',
    description:
      'A high-contention workload configured with nonzero context switching cost.',
    learningObjective:
      'Observe how frequent preemptions in Round Robin and SRTF accumulate switching overhead and reduce effective CPU utilization.',
    recommendedAlgorithms: ['RR', 'SRTF', 'FCFS'],
    defaultConfig: { algorithm: 'RR', quantum: 2, contextSwitchOverhead: 1 },
    processes: [
      makeProcess('P1', 0, 6, 0),
      makeProcess('P2', 0, 5, 1),
      makeProcess('P3', 1, 4, 2),
      makeProcess('P4', 2, 3, 3),
    ],
  },
] as const;

/**
 * Returns a fresh mutable clone of a preset's processes so the original preset is never mutated.
 */
export function clonePresetProcesses(scenario: PresetScenario): ProcessInput[] {
  return scenario.processes.map((p) => ({ ...p }));
}
