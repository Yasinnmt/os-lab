import { calculateProcessMetrics, calculateSystemMetrics } from '@/core/metrics';
import { runSimulation } from '@/core/scheduling/engine';
import { getProcessColor, type ProcessInput } from '@/core/scheduling/types';

function p(pid: string, arrivalTime: number, burstTime: number, idx = 0): ProcessInput {
  return { pid, arrivalTime, burstTime, color: getProcessColor(idx) };
}

describe('Process-Level Metrics (T-14)', () => {
  it('calculates CT, TAT, WT, and RT accurately for FCFS', () => {
    const dataset = [p('P1', 0, 4, 0), p('P2', 1, 3, 1), p('P3', 2, 1, 2)];
    const result = runSimulation(dataset, {
      algorithm: 'FCFS',
      quantum: 2,
      contextSwitchOverhead: 0,
    });
    const metrics = calculateProcessMetrics(result);

    expect(metrics).toEqual([
      expect.objectContaining({
        pid: 'P1',
        firstStartTime: 0,
        completionTime: 4,
        turnaroundTime: 4,
        waitingTime: 0,
        responseTime: 0,
      }),
      expect.objectContaining({
        pid: 'P2',
        firstStartTime: 4,
        completionTime: 7,
        turnaroundTime: 6,
        waitingTime: 3,
        responseTime: 3,
      }),
      expect.objectContaining({
        pid: 'P3',
        firstStartTime: 7,
        completionTime: 8,
        turnaroundTime: 6,
        waitingTime: 5,
        responseTime: 5,
      }),
    ]);
  });

  it('distinguishes Response Time from Waiting Time in preemptive SRTF', () => {
    // P1(0, 8) starts at 0 (RT=0), preempted at 1, resumes at 10, completes at 17 (TAT=17, WT=9)
    const dataset = [
      p('P1', 0, 8, 0),
      p('P2', 1, 4, 1),
      p('P3', 2, 9, 2),
      p('P4', 3, 5, 3),
    ];
    const result = runSimulation(dataset, {
      algorithm: 'SRTF',
      quantum: 2,
      contextSwitchOverhead: 0,
    });
    const p1 = calculateProcessMetrics(result).find((m) => m.pid === 'P1')!;
    expect(p1.responseTime).toBe(0);
    expect(p1.waitingTime).toBe(9);
    expect(p1.turnaroundTime).toBe(17);
    expect(p1.completionTime).toBe(17);
  });
});

describe('System-Level Metrics (T-15)', () => {
  it('excludes context switch overhead from CPU utilization busy time', () => {
    // P1(0, 4), P2(0, 4), CS=2 => totalDuration=10, busy=8, cs=2, util=80%, throughput=0.2
    const dataset = [p('P1', 0, 4, 0), p('P2', 0, 4, 1)];
    const result = runSimulation(dataset, {
      algorithm: 'FCFS',
      quantum: 2,
      contextSwitchOverhead: 2,
    });
    const sys = calculateSystemMetrics(result);

    expect(sys.totalDuration).toBe(10);
    expect(sys.totalBusyTime).toBe(8);
    expect(sys.totalContextSwitchTime).toBe(2);
    expect(sys.totalIdleTime).toBe(0);
    expect(sys.cpuUtilization).toBeCloseTo(80, 5);
    expect(sys.throughput).toBeCloseTo(0.2, 5);
    expect(sys.contextSwitchCount).toBe(1);
    // P1: WT=0, TAT=4, RT=0; P2: WT=6, TAT=10, RT=6
    expect(sys.averageWaitingTime).toBeCloseTo(3, 5);
    expect(sys.averageTurnaroundTime).toBeCloseTo(7, 5);
    expect(sys.averageResponseTime).toBeCloseTo(3, 5);
  });

  it('accounts for idle periods in CPU utilization and throughput over [0, max(CT)]', () => {
    // P1(2, 3), P2(8, 2) => totalDuration=10, busy=5, idle=5, util=50%, throughput=0.2
    const dataset = [p('P1', 2, 3, 0), p('P2', 8, 2, 1)];
    const result = runSimulation(dataset, {
      algorithm: 'FCFS',
      quantum: 2,
      contextSwitchOverhead: 0,
    });
    const sys = calculateSystemMetrics(result);

    expect(sys.totalDuration).toBe(10);
    expect(sys.totalBusyTime).toBe(5);
    expect(sys.totalIdleTime).toBe(5);
    expect(sys.cpuUtilization).toBeCloseTo(50, 5);
    expect(sys.throughput).toBeCloseTo(0.2, 5);
    expect(sys.contextSwitchCount).toBe(0);
  });

  it('handles zero-duration or empty results safely without NaN', () => {
    const emptyResult = {
      algorithm: 'FCFS' as const,
      config: { algorithm: 'FCFS' as const, quantum: 2, contextSwitchOverhead: 0 },
      inputProcesses: [],
      segments: [],
      events: [],
      snapshots: [],
      finalProcesses: [],
      totalDuration: 0,
      contextSwitchCount: 0,
      isComplete: false,
    };
    const sys = calculateSystemMetrics(emptyResult);
    expect(sys.cpuUtilization).toBe(0);
    expect(sys.throughput).toBe(0);
    expect(sys.averageWaitingTime).toBe(0);
    expect(Number.isNaN(sys.averageTurnaroundTime)).toBe(false);
  });
});
