import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { exportPageReplacementCsv } from '@/core/export/memoryExport';
import {
  ALL_PAGE_REPLACEMENT_ALGORITHMS,
  PAGE_REPLACEMENT_METADATA,
} from '@/core/memory/types';
import {
  type MemoryPlaybackSpeed,
  useMemoryStore,
} from '@/features/memory/stores/memoryStore';
import { BeladyExplorer } from './BeladyExplorer';
import { FrameTableGrid } from './FrameTableGrid';
import { PageReplacementComparison } from './PageReplacementComparison';

const SPEEDS: MemoryPlaybackSpeed[] = [0.5, 1, 2, 4];
const BELADY_SEQUENCE = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
const SILBERSCHATZ_SEQUENCE = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];

export function PageReplacementWorkspace() {
  const {
    prAlgorithm,
    frameCount,
    referenceInput,
    prResult,
    prComparison,
    beladySweep,
    prStepIndex,
    prIsPlaying,
    prSpeed,
    prError,
    setPrAlgorithm,
    setFrameCount,
    setReferenceInput,
    loadPageReplacementPreset,
    generateRandomReferences,
    runPrSimulation,
    prNextStep,
    prPrevStep,
    prSetStep,
    prReset,
    setPrIsPlaying,
    setPrSpeed,
  } = useMemoryStore();

  const [localityBias, setLocalityBias] = useState(true);

  useEffect(() => {
    if (!prIsPlaying || !prResult) return;
    const delayMs = Math.round(900 / prSpeed);
    const id = window.setInterval(() => {
      prNextStep();
    }, delayMs);
    return () => window.clearInterval(id);
  }, [prIsPlaying, prSpeed, prResult, prNextStep]);

  const activeStep = prResult?.steps[prStepIndex] ?? null;
  const totalSteps = prResult?.steps.length ?? 0;

  return (
    <div className="space-y-6">
      {/* Configuration Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Page Replacement Configuration</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  loadPageReplacementPreset('Silberschatz Classic', 3, SILBERSCHATZ_SEQUENCE)
                }
              >
                Classic (20 refs)
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  loadPageReplacementPreset("Belady's Anomaly", 4, BELADY_SEQUENCE, 'FIFO')
                }
              >
                Belady&apos;s Anomaly
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Algorithm Selector */}
          <div
            role="radiogroup"
            aria-label="Page replacement algorithm"
            className="grid grid-cols-2 sm:grid-cols-5 gap-2"
          >
            {ALL_PAGE_REPLACEMENT_ALGORITHMS.map((id) => {
              const meta = PAGE_REPLACEMENT_METADATA[id];
              const selected = prAlgorithm === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setPrAlgorithm(id)}
                  className={`p-2.5 rounded-[8px] border text-left transition-all cursor-pointer ${
                    selected
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)]'
                      : 'bg-[var(--surface-elevated)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="font-mono-tabular font-bold text-xs">{meta.name}</div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                    {meta.fullName}
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[var(--text-secondary)]">
            {PAGE_REPLACEMENT_METADATA[prAlgorithm].shortPrinciple}
          </p>

          {/* Reference String & Frame Count */}
          <div className="grid grid-cols-1 md:grid-cols-[1fr_130px_auto] gap-3 items-end">
            <div className="space-y-1.5">
              <label
                htmlFor="pr-reference-input"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Page Reference String (comma or space separated)
              </label>
              <input
                id="pr-reference-input"
                type="text"
                value={referenceInput}
                onChange={(e) => setReferenceInput(e.target.value)}
                className="w-full h-9 px-3 rounded-[8px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-mono-tabular text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="pr-frame-count"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Frames (1–10)
              </label>
              <input
                id="pr-frame-count"
                type="number"
                min={1}
                max={10}
                value={frameCount}
                onChange={(e) => setFrameCount(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-[8px] bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-mono-tabular text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary" size="sm" onClick={() => runPrSimulation(false)}>
                Run Full
              </Button>
              <Button variant="secondary" size="sm" onClick={() => runPrSimulation(true)}>
                Step-by-Step
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  generateRandomReferences({ length: 16, minPage: 0, maxPage: 7, localityBias })
                }
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                Random
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={localityBias}
                onChange={(e) => setLocalityBias(e.target.checked)}
                className="rounded border-[var(--border)]"
              />
              Random generator: Working-set locality bias
            </label>
            {prError && (
              <p role="alert" className="text-xs font-medium text-[var(--danger)]">
                {prError}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Metrics Summary Strip */}
      {prResult && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <Card>
            <CardContent className="py-3.5">
              <div className="text-[11px] text-[var(--text-muted)]">Total References</div>
              <div className="text-xl font-bold font-mono-tabular text-[var(--text-primary)] mt-1">
                {prResult.metrics.totalReferences}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-3.5">
              <div className="text-[11px] text-[var(--text-muted)]">Page Faults</div>
              <div className="text-xl font-bold font-mono-tabular text-[var(--danger)] mt-1">
                {prResult.metrics.pageFaults}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-3.5">
              <div className="text-[11px] text-[var(--text-muted)]">Page Hits</div>
              <div className="text-xl font-bold font-mono-tabular text-[var(--success)] mt-1">
                {prResult.metrics.pageHits}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-3.5 space-y-2">
              <div className="text-[11px] text-[var(--text-muted)]">Fault Rate</div>
              <div className="text-xl font-bold font-mono-tabular text-[var(--danger)]">
                {prResult.metrics.faultRate.toFixed(1)}%
              </div>
              <div className="h-1.5 w-full rounded-full bg-[var(--bg-primary)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--danger)] transition-all duration-300"
                  style={{ width: `${Math.min(100, prResult.metrics.faultRate)}%` }}
                />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-3.5 space-y-2">
              <div className="text-[11px] text-[var(--text-muted)]">Hit Ratio</div>
              <div className="text-xl font-bold font-mono-tabular text-[var(--success)]">
                {prResult.metrics.hitRatio.toFixed(1)}%
              </div>
              <div className="h-1.5 w-full rounded-full bg-[var(--bg-primary)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--success)] transition-all duration-300"
                  style={{ width: `${Math.min(100, prResult.metrics.hitRatio)}%` }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Playback Controls + Frame Table Grid */}
      {prResult && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CardTitle>Frame Table Execution</CardTitle>
                <Badge tone="neutral" className="font-mono-tabular">
                  Step {prStepIndex + 1} / {totalSteps}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={prPrevStep}
                  disabled={prStepIndex <= 0}
                  aria-label="Previous Step"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Prev
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    if (prStepIndex >= totalSteps - 1) {
                      prReset();
                      setPrIsPlaying(true);
                    } else {
                      setPrIsPlaying(!prIsPlaying);
                    }
                  }}
                  aria-label={prIsPlaying ? 'Pause' : 'Play'}
                >
                  {prIsPlaying ? (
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
                  onClick={prNextStep}
                  disabled={prStepIndex >= totalSteps - 1}
                  aria-label="Next Step"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={prReset}
                  aria-label="Reset"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </Button>

                <div className="flex items-center gap-1 ml-1 pl-2 border-l border-[var(--border)]">
                  {SPEEDS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setPrSpeed(s)}
                      className={`px-1.5 py-1 rounded text-[11px] font-mono-tabular cursor-pointer ${
                        prSpeed === s
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 ml-1 pl-2 border-l border-[var(--border)]">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => exportPageReplacementCsv(prResult)}
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    CSV
                  </Button>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeStep && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-[8px] bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs">
                <div className="flex items-center gap-2">
                  <Badge tone={activeStep.outcome === 'hit' ? 'success' : 'danger'}>
                    {activeStep.outcome === 'hit' ? 'PAGE HIT' : 'PAGE FAULT'}
                  </Badge>
                  <span className="text-[var(--text-primary)]">
                    {activeStep.explanation}
                  </span>
                </div>
                {prResult.algorithm === 'CLOCK' && activeStep.clockHand !== undefined && (
                  <Badge tone="info" className="font-mono-tabular">
                    Clock Hand → Frame {activeStep.clockHand}
                  </Badge>
                )}
              </div>
            )}

            {totalSteps > 1 && (
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono-tabular text-[var(--text-muted)] shrink-0">
                  t=0
                </span>
                <input
                  type="range"
                  min={0}
                  max={totalSteps - 1}
                  value={prStepIndex}
                  onChange={(e) => prSetStep(Number(e.target.value))}
                  aria-label="Scrub page replacement timeline"
                  className="os-scrubber flex-1"
                />
                <span className="text-[11px] font-mono-tabular text-[var(--text-muted)] shrink-0">
                  t={totalSteps - 1}
                </span>
              </div>
            )}

            <FrameTableGrid
              result={prResult}
              currentStepIndex={prStepIndex}
              onSelectStep={prSetStep}
            />
          </CardContent>
        </Card>
      )}

      {/* 5-Algorithm Comparison */}
      {prComparison && (
        <PageReplacementComparison
          comparison={prComparison}
          activeAlgorithm={prAlgorithm}
          onSelectAlgorithm={setPrAlgorithm}
        />
      )}

      {/* Belady's Anomaly Explorer */}
      {beladySweep && (
        <BeladyExplorer
          sweep={beladySweep}
          onLoadBeladyPreset={() =>
            loadPageReplacementPreset("Belady's Anomaly", 4, BELADY_SEQUENCE, 'FIFO')
          }
        />
      )}
    </div>
  );
}
