import { type SyncSimulationState } from '@/core/synchronization/types';
import { buildModuleExportFilename, triggerCsvDownload } from './svgPng';

function esc(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateSyncTraceCsv(state: SyncSimulationState): string {
  const lines: string[] = [];
  lines.push(`# OS Lab — Process Synchronization (${state.problemId})`);
  lines.push(`Total Steps,${state.step}`);
  lines.push(`Completed,${state.isComplete ? 'YES' : 'NO'}`);
  lines.push(`Deadlocked,${state.isDeadlocked ? 'YES' : 'NO'}`);
  lines.push(
    `Anomalies,${esc(state.anomalies.map((a) => `${a.kind}: ${a.message}`).join(' | ') || 'None')}`
  );
  lines.push('');

  lines.push(['Step', 'Thread', 'Mode', 'Instruction', 'Detail'].map(esc).join(','));
  for (const ev of state.events) {
    lines.push(
      [ev.step, ev.threadId, ev.mode, ev.instruction, ev.detail].map(esc).join(',')
    );
  }

  return lines.join('\n');
}

export function exportSyncTraceCsv(state: SyncSimulationState): string {
  const csv = generateSyncTraceCsv(state);
  const filename = buildModuleExportFilename(`sync-${state.problemId}`, 'csv');
  return triggerCsvDownload(csv, filename);
}
