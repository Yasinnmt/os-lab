import { useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { type SyncSimulationState } from '@/core/synchronization/types';
import {
  type SyncPlaybackSpeed,
  useSynchronizationStore,
} from '@/features/synchronization/stores/synchronizationStore';

const SPEEDS: SyncPlaybackSpeed[] = [0.5, 1, 2, 4];

interface SyncDualControlBarProps {
  currentState: SyncSimulationState;
  canStepBack: boolean;
}

export function SyncDualControlBar({
  currentState,
  canStepBack,
}: SyncDualControlBarProps) {
  const {
    isPlaying,
    speed,
    nextAutoStep,
    manualStepThread,
    previousStep,
    reset,
    setIsPlaying,
    setSpeed,
  } = useSynchronizationStore();

  const finished = currentState.isComplete || currentState.isDeadlocked;

  // Keyboard shortcuts (Space: Play/Pause, ArrowLeft/ArrowRight: Prev/Next) when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'ArrowRight' && !finished) {
        e.preventDefault();
        nextAutoStep();
      } else if (e.key === 'ArrowLeft' && canStepBack) {
        e.preventDefault();
        previousStep();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, canStepBack, nextAutoStep, previousStep]);

  return (
    <Card className="sticky top-16 z-20 backdrop-blur-md">
      <CardContent className="py-3.5 space-y-3">
        {/* Row 1: Deterministic Auto / Step Playback */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Playback Controls
            </span>
            <Badge tone="neutral" className="font-mono-tabular">
              Step {currentState.step}
            </Badge>
            {currentState.isDeadlocked && <Badge tone="danger">DEADLOCK</Badge>}
            {currentState.isComplete && <Badge tone="success">COMPLETED</Badge>}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              onClick={previousStep}
              disabled={!canStepBack}
              aria-label="Previous Step"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Prev
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                if (finished) {
                  reset();
                  setIsPlaying(true);
                } else {
                  setIsPlaying(!isPlaying);
                }
              }}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  Play
                </>
              )}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={nextAutoStep}
              disabled={finished}
              aria-label="Next Step"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Button>
            <Button variant="ghost" size="sm" onClick={reset} aria-label="Reset">
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </Button>

            <div className="flex items-center gap-1 ml-1 pl-2 border-l border-[var(--border)]">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`px-1.5 py-1 rounded text-[11px] font-mono-tabular cursor-pointer ${
                    speed === s
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: Manual Thread Interleaving ("Be the OS Scheduler") */}
        <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] mr-1">
            <Cpu className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span className="font-medium">Manual Interleaving:</span>
          </div>
          {currentState.threads.map((t) => {
            const disabled = t.state === 'Blocked' || t.state === 'Completed';
            return (
              <Button
                key={t.id}
                variant={disabled ? 'ghost' : 'secondary'}
                size="sm"
                disabled={disabled}
                onClick={() => manualStepThread(t.id)}
                title={
                  t.state === 'Blocked'
                    ? `Blocked on ${t.blockedOn}`
                    : t.state === 'Completed'
                      ? 'Completed'
                      : `Step ${t.id}`
                }
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: t.color }}
                />
                Step {t.id}
                {t.state === 'Blocked' && (
                  <span className="text-[10px] text-[var(--danger)] ml-1">
                    (Blocked: {t.blockedOn})
                  </span>
                )}
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
