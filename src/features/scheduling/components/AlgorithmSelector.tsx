import { Play, StepForward } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import {
  ALGORITHM_METADATA,
  ALL_ALGORITHMS,
  type SchedulingAlgorithmId,
} from '@/core/scheduling/types';
import { useSchedulingStore } from '@/features/scheduling/stores/schedulingStore';
import { cn } from '@/lib/utils/cn';

export function AlgorithmSelector() {
  const algorithm = useSchedulingStore((s) => s.algorithm);
  const quantum = useSchedulingStore((s) => s.quantum);
  const contextSwitchOverhead = useSchedulingStore((s) => s.contextSwitchOverhead);
  const processes = useSchedulingStore((s) => s.processes);
  const errorMessage = useSchedulingStore((s) => s.errorMessage);

  const setAlgorithm = useSchedulingStore((s) => s.setAlgorithm);
  const setQuantum = useSchedulingStore((s) => s.setQuantum);
  const setContextSwitchOverhead = useSchedulingStore((s) => s.setContextSwitchOverhead);
  const executeSimulation = useSchedulingStore((s) => s.executeSimulation);

  const selectedMeta = ALGORITHM_METADATA[algorithm];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Scheduling Algorithm & Parameters</CardTitle>
        <Badge tone={selectedMeta.classification === 'preemptive' ? 'warning' : 'info'}>
          {selectedMeta.classification === 'preemptive'
            ? 'Preemptive'
            : 'Non-Preemptive'}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Algorithm Radio Group */}
        <div
          role="radiogroup"
          aria-label="Scheduling Algorithm"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2"
        >
          {ALL_ALGORITHMS.map((id: SchedulingAlgorithmId) => {
            const meta = ALGORITHM_METADATA[id];
            const isSelected = algorithm === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setAlgorithm(id)}
                className={cn(
                  'text-left p-3 rounded-[8px] border transition-colors duration-120 cursor-pointer flex flex-col gap-1',
                  isSelected
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)]'
                    : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular font-semibold text-sm text-[var(--text-primary)]">
                    {meta.name}
                  </span>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[var(--bg-primary)]/60 text-[var(--text-secondary)]">
                    {meta.classification === 'preemptive' ? 'Preemptive' : 'Non-Preempt'}
                  </span>
                </div>
                <span className="text-[11px] text-[var(--text-muted)] line-clamp-2 leading-snug">
                  {meta.fullName}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[var(--text-secondary)]">
          <strong className="text-[var(--text-primary)]">{selectedMeta.fullName}:</strong>{' '}
          {selectedMeta.shortPrinciple}
        </p>

        {/* Parameters + Execute Actions */}
        <div className="flex flex-wrap items-end justify-between gap-4 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-end gap-4">
            {selectedMeta.requiresQuantum && (
              <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
                Time Quantum (RR)
                <input
                  type="number"
                  aria-label="Time Quantum"
                  min={1}
                  step={1}
                  value={quantum}
                  onChange={(e) => setQuantum(Number(e.target.value))}
                  className="w-28 h-9 px-2.5 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border)] text-sm text-[var(--text-primary)] font-mono-tabular"
                />
              </label>
            )}

            <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
              Context Switch Overhead
              <input
                type="number"
                aria-label="Context Switch Overhead"
                min={0}
                step={1}
                value={contextSwitchOverhead}
                onChange={(e) => setContextSwitchOverhead(Number(e.target.value))}
                className="w-32 h-9 px-2.5 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border)] text-sm text-[var(--text-primary)] font-mono-tabular"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              disabled={processes.length === 0}
              onClick={() => executeSimulation('step')}
            >
              <StepForward className="w-4 h-4" aria-hidden="true" />
              Step-by-Step
            </Button>
            <Button
              variant="primary"
              disabled={processes.length === 0}
              onClick={() => executeSimulation('full')}
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              Run Full Simulation
            </Button>
          </div>
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="text-xs text-[var(--danger)] bg-[var(--danger)]/10 border border-[var(--danger)]/25 rounded-[6px] px-3 py-2"
          >
            {errorMessage}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
