import {
  type BankersSafetyResult,
  type BankersStateInput,
  type RagDetectionResult,
  type RagGraphInput,
} from '@/core/deadlock/types';
import { buildModuleExportFilename, triggerCsvDownload } from './svgPng';

function esc(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateBankersCsv(
  state: BankersStateInput,
  safety: BankersSafetyResult
): string {
  const lines: string[] = [];
  lines.push("# OS Lab — Banker's Algorithm Safety Analysis");
  lines.push(`Verdict,${safety.isSafe ? 'SAFE' : 'UNSAFE'}`);
  lines.push(`Safe Sequence,${esc(safety.safeSequence.join(' -> '))}`);
  lines.push(`Available,${esc(state.available.join(' '))}`);
  lines.push('');

  lines.push(
    [
      'PID',
      ...state.resourceIds.map((r) => `Alloc_${r}`),
      ...state.resourceIds.map((r) => `Max_${r}`),
      ...state.resourceIds.map((r) => `Need_${r}`),
    ]
      .map(esc)
      .join(',')
  );

  state.processIds.forEach((pid, i) => {
    lines.push(
      [
        pid,
        ...(state.allocation[i] ?? []),
        ...(state.max[i] ?? []),
        ...(safety.need[i] ?? []),
      ]
        .map(esc)
        .join(',')
    );
  });

  lines.push('');
  lines.push(['Step', 'Candidate', 'Satisfied', 'Work After', 'Explanation'].map(esc).join(','));
  for (const step of safety.steps) {
    lines.push(
      [
        step.stepIndex + 1,
        step.candidatePid ?? '',
        step.satisfied ? 'YES' : 'NO',
        `[${step.workAfter.join(' ')}]`,
        step.explanation,
      ]
        .map(esc)
        .join(',')
    );
  }

  return lines.join('\n');
}

export function exportBankersCsv(
  state: BankersStateInput,
  safety: BankersSafetyResult
): string {
  const csv = generateBankersCsv(state, safety);
  const filename = buildModuleExportFilename('deadlock-bankers', 'csv');
  return triggerCsvDownload(csv, filename);
}

export function generateRagCsv(
  graph: RagGraphInput,
  detection: RagDetectionResult
): string {
  const lines: string[] = [];
  lines.push('# OS Lab — RAG Deadlock Detection');
  lines.push(`Mode,${detection.mode}`);
  lines.push(`Status,${detection.status}`);
  lines.push(`Deadlocked Processes,${esc(detection.deadlockedProcessIds.join(' '))}`);
  lines.push(`Available,${esc(detection.availableVector.join(' '))}`);
  lines.push('');

  lines.push(
    [
      'Process',
      ...graph.resources.map((r) => `Alloc_${r.label}`),
      ...graph.resources.map((r) => `Req_${r.label}`),
    ]
      .map(esc)
      .join(',')
  );

  graph.processes.forEach((p, i) => {
    lines.push(
      [
        p.label,
        ...(detection.allocationMatrix[i] ?? []),
        ...(detection.requestMatrix[i] ?? []),
      ]
        .map(esc)
        .join(',')
    );
  });

  return lines.join('\n');
}

export function exportRagCsv(
  graph: RagGraphInput,
  detection: RagDetectionResult
): string {
  const csv = generateRagCsv(graph, detection);
  const filename = buildModuleExportFilename('deadlock-rag', 'csv');
  return triggerCsvDownload(csv, filename);
}
