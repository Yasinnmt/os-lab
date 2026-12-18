import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { type PageReplacementResult } from '@/core/memory/types';
import { cn } from '@/lib/utils/cn';

interface FrameTableGridProps {
  result: PageReplacementResult;
  currentStepIndex: number;
  onSelectStep: (stepIndex: number) => void;
}

export function FrameTableGrid({
  result,
  currentStepIndex,
  onSelectStep,
}: FrameTableGridProps) {
  const isClock = result.algorithm === 'CLOCK';
  const isLfu = result.algorithm === 'LFU';
  const frameIndices = Array.from({ length: result.frameCount }, (_, i) => i);

  return (
    <div
      className="overflow-x-auto rounded-[10px] border border-[var(--border)] bg-[var(--surface)]"
      role="region"
      aria-label="Page Replacement Frame Table"
    >
      <table className="w-full border-collapse text-xs font-mono-tabular">
        <thead>
          <tr className="border-b border-[var(--border)] bg-[var(--surface-elevated)]">
            <th
              scope="row"
              className="sticky left-0 z-10 bg-[var(--surface-elevated)] px-3 py-2.5 text-left text-[11px] font-semibold text-[var(--text-secondary)] border-r border-[var(--border)] min-w-[104px]"
            >
              Step / Ref
            </th>
            {result.steps.map((step) => {
              const isCurrent = step.stepIndex === currentStepIndex;
              const isFuture = step.stepIndex > currentStepIndex;
              return (
                <th
                  key={step.stepIndex}
                  scope="col"
                  className={cn(
                    'px-2.5 py-2 text-center border-r border-[var(--border-subtle)] min-w-[68px] transition-colors',
                    isCurrent && 'bg-[var(--accent-soft)] ring-1 ring-inset ring-[var(--accent)]',
                    isFuture && 'opacity-45'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSelectStep(step.stepIndex)}
                    className="w-full flex flex-col items-center gap-0.5 cursor-pointer"
                    aria-label={`Jump to step ${step.stepIndex + 1}, page ${step.page}`}
                  >
                    <span className="text-[10px] text-[var(--text-muted)]">
                      t={step.stepIndex}
                    </span>
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      {step.page}
                    </span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {frameIndices.map((frameIdx) => (
            <tr
              key={frameIdx}
              className="border-b border-[var(--border-subtle)]"
            >
              <th
                scope="row"
                className="sticky left-0 z-10 bg-[var(--surface)] px-3 py-2.5 text-left text-[11px] font-medium text-[var(--text-secondary)] border-r border-[var(--border)]"
              >
                Frame {frameIdx}
              </th>
              {result.steps.map((step) => {
                const slot = step.frames[frameIdx];
                const isCurrent = step.stepIndex === currentStepIndex;
                const isFuture = step.stepIndex > currentStepIndex;
                const isTarget = step.targetFrameIndex === frameIdx;
                const isClockHand = isClock && step.clockHand === frameIdx;

                return (
                  <td
                    key={step.stepIndex}
                    onClick={() => onSelectStep(step.stepIndex)}
                    className={cn(
                      'px-2 py-2 text-center border-r border-[var(--border-subtle)] cursor-pointer transition-colors align-middle',
                      isCurrent && 'bg-[var(--accent-soft)]/50',
                      isFuture && 'opacity-35',
                      !isFuture &&
                        isTarget &&
                        step.outcome === 'hit' &&
                        'bg-[var(--success)]/12',
                      !isFuture &&
                        isTarget &&
                        step.outcome === 'fault' &&
                        'bg-[var(--danger)]/12'
                    )}
                  >
                    {slot && slot.page !== null ? (
                      <div className="flex flex-col items-center justify-center gap-0.5">
                        <div className="inline-flex items-center gap-1">
                          {isClockHand && (
                            <ArrowRight
                              className="w-3 h-3 text-[var(--accent)] shrink-0"
                              aria-label="Clock hand"
                            />
                          )}
                          <span
                            className={cn(
                              'font-semibold text-[13px]',
                              isTarget && step.outcome === 'hit'
                                ? 'text-[var(--success)]'
                                : isTarget && step.outcome === 'fault'
                                  ? 'text-[var(--danger)]'
                                  : 'text-[var(--text-primary)]'
                            )}
                          >
                            {slot.page}
                          </span>
                        </div>

                        {isClock && slot.referenceBit !== undefined && (
                          <span
                            className={cn(
                              'text-[9px] px-1 rounded leading-tight border',
                              slot.referenceBit === 1
                                ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/30'
                                : 'bg-[var(--surface-elevated)] text-[var(--text-muted)] border-[var(--border)]'
                            )}
                          >
                            R={slot.referenceBit}
                          </span>
                        )}

                        {isLfu && slot.frequency !== undefined && (
                          <span className="text-[9px] px-1 rounded leading-tight bg-[var(--surface-elevated)] text-[var(--text-secondary)] border border-[var(--border)]">
                            f={slot.frequency}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-[var(--text-muted)]">
                        {isClockHand ? '→ ·' : '·'}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}

          {/* Outcome Row */}
          <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-elevated)]/40">
            <th
              scope="row"
              className="sticky left-0 z-10 bg-[var(--surface)] px-3 py-2 text-left text-[11px] font-medium text-[var(--text-secondary)] border-r border-[var(--border)]"
            >
              Status
            </th>
            {result.steps.map((step) => {
              const isFuture = step.stepIndex > currentStepIndex;
              return (
                <td
                  key={step.stepIndex}
                  className={cn(
                    'px-2 py-2 text-center border-r border-[var(--border-subtle)]',
                    isFuture && 'opacity-35'
                  )}
                >
                  <Badge
                    tone={step.outcome === 'hit' ? 'success' : 'danger'}
                    className="px-1.5 py-0 text-[10px]"
                  >
                    {step.outcome === 'hit' ? 'H' : 'F'}
                  </Badge>
                </td>
              );
            })}
          </tr>

          {/* Evicted Row */}
          <tr>
            <th
              scope="row"
              className="sticky left-0 z-10 bg-[var(--surface)] px-3 py-2 text-left text-[11px] font-medium text-[var(--text-secondary)] border-r border-[var(--border)]"
            >
              Evicted
            </th>
            {result.steps.map((step) => {
              const isFuture = step.stepIndex > currentStepIndex;
              return (
                <td
                  key={step.stepIndex}
                  className={cn(
                    'px-2 py-2 text-center border-r border-[var(--border-subtle)] text-[11px]',
                    isFuture && 'opacity-35',
                    step.evictedPage !== null
                      ? 'text-[var(--warning)] font-semibold'
                      : 'text-[var(--text-muted)]'
                  )}
                >
                  {step.evictedPage !== null ? step.evictedPage : '—'}
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
