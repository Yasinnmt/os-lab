import { useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import {
  canStepBackward,
  canStepForward,
  getLastStepIndex,
} from '@/core/scheduling/engine';
import type { SimulationStepSnapshot } from '@/core/scheduling/types';
import {
  useSchedulingStore,
  type PlaybackSpeed,
} from '@/features/scheduling/stores/schedulingStore';

const SPEED_OPTIONS: readonly PlaybackSpeed[] = [0.5, 1, 2, 4] as const;

export interface SimulationControlsProps {
  snapshot: SimulationStepSnapshot;
}

export function SimulationControls({ snapshot }: SimulationControlsProps) {
  const result = useSchedulingStore((s) => s.simulationResult);
  const currentStepIndex = useSchedulingStore((s) => s.currentStepIndex);
  const isPlaying = useSchedulingStore((s) => s.isPlaying);
  const playbackSpeed = useSchedulingStore((s) => s.playbackSpeed);

  const nextStep = useSchedulingStore((s) => s.nextStep);
  const previousStep = useSchedulingStore((s) => s.previousStep);
  const resetSimulation = useSchedulingStore((s) => s.resetSimulation);
  const setIsPlaying = useSchedulingStore((s) => s.setIsPlaying);
  const setPlaybackSpeed = useSchedulingStore((s) => s.setPlaybackSpeed);
  const setStepIndex = useSchedulingStore((s) => s.setStepIndex);

  useEffect(() => {
    if (!isPlaying || !result) return;
    if (!canStepForward(result, currentStepIndex)) {
      setIsPlaying(false);
      return;
    }

    const intervalMs = Math.round(900 / playbackSpeed);
    const id = window.setInterval(() => {
      nextStep();
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [isPlaying, playbackSpeed, result, currentStepIndex, nextStep, setIsPlaying]);

  if (!result) return null;

  const lastStep = getLastStepIndex(result);
  const hasPrev = canStepBackward(currentStepIndex);
  const hasNext = canStepForward(result, currentStepIndex);

  const handlePlayToggle = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (!hasNext) {
      setStepIndex(0);
    }
    setIsPlaying(true);
  };

  const candidates = snapshot.explanation?.candidates;

  return (
    <Card>
      <CardContent className="space-y-3.5">
        {/* Transport Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="primary"
              size="sm"
              onClick={handlePlayToggle}
              aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
              className="min-w-[78px]"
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

            <div className="inline-flex items-center rounded-[7px] border border-[var(--border)] bg-[var(--surface-elevated)] p-0.5 gap-0.5">
              <Button
                variant="ghost"
                size="sm"
                disabled={!hasPrev}
                onClick={previousStep}
                aria-label="Previous Step"
                className="h-7 px-2.5"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Previous Step
              </Button>
              <span className="w-px h-4 bg-[var(--border)]" aria-hidden="true" />
              <Button
                variant="ghost"
                size="sm"
                disabled={!hasNext}
                onClick={nextStep}
                aria-label="Next Step"
                className="h-7 px-2.5"
              >
                Next Step
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={resetSimulation}
              aria-label="Reset simulation"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Badge tone="neutral" className="font-mono-tabular px-2.5 py-1">
              Step {currentStepIndex} / {lastStep} · t = {snapshot.time}
            </Badge>

            <div
              className="inline-flex items-center rounded-[7px] bg-[var(--bg-primary)] border border-[var(--border)] p-0.5"
              role="group"
              aria-label="Playback Speed"
            >
              {SPEED_OPTIONS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2 py-1 text-[11px] font-mono-tabular rounded-[5px] transition-colors cursor-pointer ${
                    playbackSpeed === spd
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scrubber */}
        <input
          type="range"
          aria-label="Simulation step scrubber"
          min={0}
          max={lastStep}
          value={currentStepIndex}
          onChange={(e) => setStepIndex(Number(e.target.value))}
          className="w-full os-scrubber cursor-pointer"
        />

        {/* Scheduling Decision Explanation Callout */}
        <div
          className="p-3.5 rounded-[8px] bg-[var(--bg-primary)]/80 border border-[var(--border)] space-y-2.5"
          aria-live="polite"
        >
          <div className="flex items-start gap-2.5">
            <div className="w-6 h-6 rounded-[6px] bg-[var(--info)]/12 border border-[var(--info)]/25 flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--info)]" aria-hidden="true" />
            </div>
            <div className="text-xs leading-relaxed text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)] font-mono-tabular">
                Decision @ t={snapshot.time}:{' '}
              </span>
              {snapshot.explanation
                ? snapshot.explanation.summary
                : 'Initial state before CPU dispatch. Use Next Step or Play to inspect every scheduling decision.'}
            </div>
          </div>

          {candidates && candidates.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pl-8">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--text-muted)] mr-1">
                Candidates:
              </span>
              {candidates.map((c) => {
                const isWinner = c.pid === snapshot.explanation?.selectedPid;
                return (
                  <span
                    key={c.pid}
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] text-[11px] font-mono-tabular border ${
                      isWinner
                        ? 'bg-[var(--accent-soft)]/80 border-[var(--accent)]/50 text-[var(--text-primary)] font-semibold'
                        : 'bg-[var(--surface-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <span>{c.pid}</span>
                    <span className="text-[var(--text-muted)]">·</span>
                    <span>
                      {c.responseRatio !== undefined
                        ? `RR ${c.responseRatio.toFixed(2)}`
                        : `rem ${c.remainingTime}`}
                    </span>
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
