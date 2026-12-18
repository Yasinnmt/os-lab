import {
  type ContiguousAllocationResult,
  type PageReplacementResult,
} from '@/core/memory/types';
import { buildModuleExportFilename, triggerCsvDownload } from './svgPng';

function escapeCsv(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates deterministic CSV content for a Page Replacement simulation result.
 */
export function generatePageReplacementCsv(result: PageReplacementResult): string {
  const lines: string[] = [];
  lines.push(`# OS Lab — Page Replacement (${result.algorithm})`);
  lines.push(`Frames,${result.frameCount}`);
  lines.push(`Total References,${result.metrics.totalReferences}`);
  lines.push(`Page Faults,${result.metrics.pageFaults}`);
  lines.push(`Page Hits,${result.metrics.pageHits}`);
  lines.push(`Fault Rate (%),${result.metrics.faultRate.toFixed(2)}`);
  lines.push(`Hit Ratio (%),${result.metrics.hitRatio.toFixed(2)}`);
  lines.push('');

  const frameHeaders = Array.from({ length: result.frameCount }, (_, i) => `Frame ${i}`);
  lines.push(
    ['Step', 'Page', 'Outcome', 'Evicted', ...frameHeaders, 'Explanation']
      .map(escapeCsv)
      .join(',')
  );

  for (const step of result.steps) {
    const frameValues = step.frames.map((f) => (f.page === null ? '-' : f.page));
    lines.push(
      [
        step.stepIndex,
        step.page,
        step.outcome.toUpperCase(),
        step.evictedPage ?? '',
        ...frameValues,
        step.explanation,
      ]
        .map(escapeCsv)
        .join(',')
    );
  }

  return lines.join('\n');
}

export function exportPageReplacementCsv(result: PageReplacementResult): string {
  const csv = generatePageReplacementCsv(result);
  const filename = buildModuleExportFilename(`memory-pr-${result.algorithm}`, 'csv');
  return triggerCsvDownload(csv, filename);
}

/**
 * Generates deterministic CSV content for a Contiguous Memory Allocation result.
 */
export function generateAllocationCsv(result: ContiguousAllocationResult): string {
  const lines: string[] = [];
  lines.push(`# OS Lab — Contiguous Memory Allocation (${result.algorithm})`);
  lines.push(`Total Memory (KB),${result.totalMemory}`);
  lines.push(`Allocated Memory (KB),${result.metrics.allocatedMemory}`);
  lines.push(`Free Memory (KB),${result.metrics.freeMemory}`);
  lines.push(`Utilization (%),${result.metrics.utilization.toFixed(2)}`);
  lines.push(`Free Holes,${result.metrics.holeCount}`);
  lines.push(`Largest Free Hole (KB),${result.metrics.largestFreeHole}`);
  lines.push(`External Fragmentation (%),${result.metrics.externalFragmentation.toFixed(2)}`);
  lines.push(`Allocation Success Rate (%),${result.metrics.allocationSuccessRate.toFixed(2)}`);
  lines.push('');

  lines.push(
    [
      'Step',
      'Operation',
      'Outcome',
      'Allocated (KB)',
      'Free (KB)',
      'Holes',
      'External Fragmentation (%)',
      'Explanation',
    ]
      .map(escapeCsv)
      .join(',')
  );

  for (const step of result.steps) {
    const opLabel =
      step.operation.type === 'ALLOCATE'
        ? `ALLOCATE ${step.operation.pid} (${step.operation.size} KB)`
        : step.operation.type === 'DEALLOCATE'
          ? `DEALLOCATE ${step.operation.pid}`
          : 'COMPACT';

    lines.push(
      [
        step.stepIndex + 1,
        opLabel,
        step.outcome.toUpperCase(),
        step.metrics.allocatedMemory,
        step.metrics.freeMemory,
        step.metrics.holeCount,
        step.metrics.externalFragmentation.toFixed(2),
        step.explanation,
      ]
        .map(escapeCsv)
        .join(',')
    );
  }

  return lines.join('\n');
}

export function exportAllocationCsv(result: ContiguousAllocationResult): string {
  const csv = generateAllocationCsv(result);
  const filename = buildModuleExportFilename(`memory-alloc-${result.algorithm}`, 'csv');
  return triggerCsvDownload(csv, filename);
}
