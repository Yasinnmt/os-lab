import { Play, SlidersHorizontal, StepForward } from 'lucide-react';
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
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
          <CardTitle>Scheduling Policy</CardTitle>
        </div>
        <Badge tone={selectedMeta.classification === 'preemptive' ? 'warning' : 'info'}>
          {selectedMeta.classification === 'preemptive'
            ? 'Preemptive'
            : 'Non-Preemptive'}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Algorithm Radio Grid */}
        <div
          role="radiogroup"
          aria-label="Scheduling Algorithm"
          className="grid grid-cols-2 sm:grid-cols-5 xl:grid-cols-2 gap-2"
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
                  'text-left p-2.5 rounded-[8px] border transition-all duration-120 cursor-pointer flex flex-col gap-1',
                  isSelected
                    ? 'bg-[var(--accent-soft)]/70 border-[var(--accent)] text-[var(--text-primary)] shadow-[0_0_0_1px_rgba(96,165,250,0.2)]'
                    : 'bg-[var(--bg-primary)]/60 border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:border-[#364759] hover:text-[var(--text-primary)]'
                )}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="font-mono-tabular font-bold text-xs text-[var(--text-primary)]">
                    {meta.name}
                  </span>
                  <span
                    className={cn(
                      'w-1.5 h-1.5 rounded-full',
                      meta.classification === 'preemptive'
                        ? 'bg-[var(--warning)]'
                        : 'bg-[var(--info)]'
                    )}
                    aria-hidden="true"
                  />
                </div>
                <span className="text-[11px] text-[var(--text-muted)] line-clamp-1">
                  {meta.fullName}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[var(--text-secondary)] leading-relaxed bg-[var(--bg-primary)]/50 border border-[var(--border-subtle)] rounded-[8px] px-3 py-2">
          <strong className="text-[var(--text-primary)]">{selectedMeta.fullName}:</strong>{' '}
          {selectedMeta.shortPrinciple}
        </p>

        {/* Parameters */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          {selectedMeta.requiresQuantum && (
            <label className="flex flex-col gap-1 text-[11px] font-medium text-[var(--text-secondary)]">
              Time Quantum (RR)
              <input
                type="number"
                aria-label="Time Quantum"
                min={1}
                step={1}
                value={quantum}
                onChange={(e) => setQuantum(Number(e.target.value))}
                className="h-9 px-2.5 rounded-[8px] bg-[var(--bg-primary)] border border-[var(--border)] text-sm text-[var(--text-primary)] font-mono-tabular focus:border-[var(--accent)]"
              />
            </label>
          )}

          <label
            className={cn(
              'flex flex-col gap-1 text-[11px] font-medium text-[var(--text-secondary)]',
              !selectedMeta.requiresQuantum && 'col-span-2'
            )}
          >
            Context Switch Overhead
            <input
              type="number"
              aria-label="Context Switch Overhead"
              min={0}
              step={1}
              value={contextSwitchOverhead}
              onChange={(e) => setContextSwitchOverhead(Number(e.target.value))}
              className="h-9 px-2.5 rounded-[8px] bg-[var(--bg-primary)] border border-[var(--border)] text-sm text-[var(--text-primary)] font-mono-tabular focus:border-[var(--accent)]"
            />
          </label>
        </div>

        {/* Execute Actions */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <Button
            variant="secondary"
            disabled={processes.length === 0}
            onClick={() => executeSimulation('step')}
            className="w-full"
          >
            <StepForward className="w-4 h-4" aria-hidden="true" />
            Step-by-Step
          </Button>
          <Button
            variant="primary"
            disabled={processes.length === 0}
            onClick={() => executeSimulation('full')}
            className="w-full"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            Run Full Simulation
          </Button>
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
