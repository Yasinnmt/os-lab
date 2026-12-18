import type {
  ProcessMetrics,
  SimulationResult,
  SystemMetrics,
} from '@/core/scheduling/types';

/**
 * Calculates per-process scheduling metrics from a standardized SimulationResult (T-14).
 *
 * Formulas:
 * - Turnaround Time (TAT) = CT - AT
 * - Waiting Time (WT)     = TAT - BT (total time spent waiting in Ready Queue)
 * - Response Time (RT)    = firstStartTime - AT
 */
export function calculateProcessMetrics(result: SimulationResult): ProcessMetrics[] {
  const metrics: ProcessMetrics[] = [];

  for (const proc of result.finalProcesses) {
    if (proc.completionTime === null || proc.firstStartTime === null) {
      continue;
    }

    const completionTime = proc.completionTime;
    const turnaroundTime = completionTime - proc.arrivalTime;
    const waitingTime = Math.max(0, turnaroundTime - proc.burstTime);
    const responseTime = proc.firstStartTime - proc.arrivalTime;

    metrics.push({
      pid: proc.pid,
      color: proc.color,
      arrivalTime: proc.arrivalTime,
      burstTime: proc.burstTime,
      firstStartTime: proc.firstStartTime,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
    });
  }

  return metrics;
}

/**
 * Calculates system-level scheduling metrics from a standardized SimulationResult (T-15).
 *
 * Measurement interval (PRD D-06 & D-07): [0, max(CT)] = result.totalDuration.
 * Context Switch Overhead is excluded from process busy time.
 */
export function calculateSystemMetrics(
  result: SimulationResult,
  precomputedProcessMetrics?: readonly ProcessMetrics[]
): SystemMetrics {
  const processMetrics = precomputedProcessMetrics ?? calculateProcessMetrics(result);
  const completedCount = processMetrics.length;

  let totalBusyTime = 0;
  let totalIdleTime = 0;
  let totalContextSwitchTime = 0;

  for (const seg of result.segments) {
    if (seg.kind === 'process') {
      totalBusyTime += seg.duration;
    } else if (seg.kind === 'idle') {
      totalIdleTime += seg.duration;
    } else if (seg.kind === 'context-switch') {
      totalContextSwitchTime += seg.duration;
    }
  }

  const totalDuration = result.totalDuration;

  const sumWT = processMetrics.reduce((acc, m) => acc + m.waitingTime, 0);
  const sumTAT = processMetrics.reduce((acc, m) => acc + m.turnaroundTime, 0);
  const sumRT = processMetrics.reduce((acc, m) => acc + m.responseTime, 0);

  const averageWaitingTime = completedCount > 0 ? sumWT / completedCount : 0;
  const averageTurnaroundTime = completedCount > 0 ? sumTAT / completedCount : 0;
  const averageResponseTime = completedCount > 0 ? sumRT / completedCount : 0;
  const cpuUtilization =
    totalDuration > 0 ? (totalBusyTime / totalDuration) * 100 : 0;
  const throughput = totalDuration > 0 ? completedCount / totalDuration : 0;

  return {
    averageWaitingTime,
    averageTurnaroundTime,
    averageResponseTime,
    cpuUtilization,
    throughput,
    contextSwitchCount: result.contextSwitchCount,
    totalDuration,
    totalBusyTime,
    totalIdleTime,
    totalContextSwitchTime,
  };
}
