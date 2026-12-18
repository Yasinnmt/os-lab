import { useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Info,
  Pause,
  Play,
  RotateCcw,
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

  // Playback timer only drives stepping through precomputed deterministic snapshots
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

  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Transport Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handlePlayToggle}
              aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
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
              disabled={!hasPrev}
              onClick={previousStep}
              aria-label="Previous Step"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Previous Step
            </Button>

            <Button
              variant="secondary"
              size="sm"
              disabled={!hasNext}
              onClick={nextStep}
              aria-label="Next Step"
            >
              Next Step
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Button>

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

          {/* Step Counter & Speed Selector */}
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="neutral" className="font-mono-tabular">
              Step {currentStepIndex} / {lastStep} · t = {snapshot.time}
            </Badge>

            <div
              className="inline-flex items-center rounded-[6px] bg-[var(--surface-elevated)] border border-[var(--border)] p-0.5"
              role="group"
              aria-label="Playback Speed"
            >
              {SPEED_OPTIONS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2 py-1 text-xs font-mono-tabular rounded-[4px] transition-colors cursor-pointer ${
                    playbackSpeed === spd
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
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
          className="w-full accent-[var(--accent)] cursor-pointer"
        />

        {/* Educational Decision Explanation */}
        <div
          className="p-3 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-start gap-2.5"
          aria-live="polite"
        >
          <Info className="w-4 h-4 text-[var(--info)] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs leading-relaxed text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]">
              Scheduling Decision (t = {snapshot.time}):{' '}
            </span>
            {snapshot.explanation
              ? snapshot.explanation.summary
              : 'Initial state before CPU dispatch. Use Next Step or Play to step through scheduling decisions.'}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
