import { calculateProcessMetrics, calculateSystemMetrics } from '@/core/metrics';
import type { SimulationResult } from '@/core/scheduling/types';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function row(cells: Array<string | number>): string {
  return cells.map(escapeCsvCell).join(',');
}

/**
 * Generates an RFC-4180 compliant CSV string containing simulation metadata,
 * process inputs + metrics, system metrics summary, and execution timeline (T-29).
 * Does not mutate simulation state.
 */
export function generateSimulationCsv(result: SimulationResult): string {
  const processMetrics = calculateProcessMetrics(result);
  const systemMetrics = calculateSystemMetrics(result, processMetrics);
  const lines: string[] = [];

  lines.push(row(['Section', 'Key', 'Value']));
  lines.push(row(['Configuration', 'Algorithm', result.algorithm]));
  if (result.algorithm === 'RR') {
    lines.push(row(['Configuration', 'Time Quantum', result.config.quantum]));
  }
  lines.push(
    row([
      'Configuration',
      'Context Switch Overhead',
      result.config.contextSwitchOverhead,
    ])
  );
  lines.push('');

  lines.push(
    row([
      'PID',
      'Arrival Time',
      'Burst Time',
      'First Start Time',
      'Completion Time',
      'Turnaround Time',
      'Waiting Time',
      'Response Time',
    ])
  );
  for (const pm of processMetrics) {
    lines.push(
      row([
        pm.pid,
        pm.arrivalTime,
        pm.burstTime,
        pm.firstStartTime,
        pm.completionTime,
        pm.turnaroundTime,
        pm.waitingTime,
        pm.responseTime,
      ])
    );
  }
  lines.push('');

  lines.push(row(['System Metric', 'Value']));
  lines.push(row(['Average Waiting Time', systemMetrics.averageWaitingTime.toFixed(2)]));
  lines.push(
    row(['Average Turnaround Time', systemMetrics.averageTurnaroundTime.toFixed(2)])
  );
  lines.push(row(['Average Response Time', systemMetrics.averageResponseTime.toFixed(2)]));
  lines.push(row(['CPU Utilization (%)', systemMetrics.cpuUtilization.toFixed(2)]));
  lines.push(row(['Throughput (proc/unit)', systemMetrics.throughput.toFixed(4)]));
  lines.push(row(['Context Switch Count', systemMetrics.contextSwitchCount]));
  lines.push(row(['Total Duration', systemMetrics.totalDuration]));
  lines.push('');

  lines.push(row(['Segment Kind', 'PID', 'Start Time', 'End Time', 'Duration']));
  for (const seg of result.segments) {
    lines.push(
      row([seg.kind, seg.pid ?? '-', seg.startTime, seg.endTime, seg.duration])
    );
  }

  return lines.join('\r\n');
}

export function buildExportFilename(
  algorithm: string,
  extension: 'csv' | 'png'
): string {
  const safeAlgo = algorithm.toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  return `os-lab-${safeAlgo}-${timestamp}.${extension}`;
}

export function downloadCsvFile(result: SimulationResult): string {
  const csv = generateSimulationCsv(result);
  const filename = buildExportFilename(result.algorithm, 'csv');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return filename;
}
